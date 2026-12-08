const Item = require('../models/Item');
const {
  CATEGORIES,
  ITEM_TYPES,
  ITEM_STATUSES,
  STATUS_BY_TYPE,
  getInitialStatus,
} = require('../utils/constants');
const {
  isOwnUploadedImage,
  isValidId,
  escapeRegex,
  queryString,
} = require('../utils/helpers');
const { getOwnedItemImagePublicId } = require('../utils/cloudinary');
const { deleteClaimsForItem, removeImageIfUnused } = require('../utils/cleanup');
const { serializeItem, toDateString } = require('../utils/serializers');

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

const TEXT_RULES = [
  { key: 'title', label: 'Title', min: 3, max: 80 },
  { key: 'description', label: 'Description', min: 10, max: 500 },
  { key: 'location', label: 'Location', min: 2, max: 100 },
];

// Validate the editable fields of a post.
// requireAll = true  -> create (everything is required)
// requireAll = false -> update (only the fields that were sent are checked)
const validateItemFields = (body, { requireAll, userId }) => {
  const data = {};

  for (const rule of TEXT_RULES) {
    const value = body[rule.key];

    if (value === undefined) {
      if (requireAll) return { error: `${rule.label} is required` };
      continue;
    }

    if (typeof value !== 'string') return { error: 'Invalid input data' };

    const text = value.trim();

    if (text.length < rule.min || text.length > rule.max) {
      return { error: `${rule.label} must be between ${rule.min} and ${rule.max} characters` };
    }

    data[rule.key] = text;
  }

  if (body.category === undefined) {
    if (requireAll) return { error: 'Category is required' };
  } else if (!CATEGORIES.includes(body.category)) {
    return { error: 'Invalid category' };
  } else {
    data.category = body.category;
  }

  if (body.date === undefined) {
    if (requireAll) return { error: 'Date is required' };
  } else {
    if (typeof body.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
      return { error: 'Date must be in YYYY-MM-DD format' };
    }

    const parsed = new Date(`${body.date}T00:00:00.000Z`);

    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== body.date) {
      return { error: 'Invalid date' };
    }

    // One day of tolerance for time zones
    if (parsed.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
      return { error: 'The date cannot be in the future' };
    }

    data.date = parsed;
  }

  if (body.imageUrl !== undefined) {
    if (typeof body.imageUrl !== 'string') return { error: 'Invalid image' };

    const url = body.imageUrl.trim();

    // Only images uploaded by this user through /api/upload are accepted.
    // Legacy local URLs remain temporarily valid until the migration script runs.
    if (url !== '' && !isOwnUploadedImage(url, userId)) {
      return { error: 'Invalid image' };
    }

    data.imageUrl = url;
    data.imagePublicId = url ? (getOwnedItemImagePublicId(url, userId) || '') : '';
  }

  return { data };
};

// GET /api/items?search=&type=&category=&status=&mine=true
// Everyone sees approved posts. A user also sees all of his own posts.
const getItems = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { search, type, category, status, mine } = req.query;

    const filter = {};

    if (mine === 'true') {
      filter.user = userId;
    } else {
      filter.$or = [{ reviewStatus: 'approved' }, { user: userId }];
    }

    const typeValue = queryString(type);
    if (typeValue) {
      if (!ITEM_TYPES.includes(typeValue)) return fail(res, 400, 'Invalid type');
      filter.type = typeValue;
    }

    const categoryValue = queryString(category);
    if (categoryValue) {
      if (!CATEGORIES.includes(categoryValue)) return fail(res, 400, 'Invalid category');
      filter.category = categoryValue;
    }

    const statusValue = queryString(status);
    if (statusValue) {
      if (!ITEM_STATUSES.includes(statusValue)) return fail(res, 400, 'Invalid status');
      filter.status = statusValue;
    }

    const searchValue = queryString(search);
    if (searchValue) {
      const regex = { $regex: escapeRegex(searchValue), $options: 'i' };
      filter.$and = [{ $or: [{ title: regex }, { description: regex }, { location: regex }] }];
    }

    const items = await Item.find(filter)
      .populate({ path: 'user', select: 'email', populate: { path: 'profile', select: 'fullName user' } })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: items.length,
      items: items.map(serializeItem),
    });
  } catch (error) {
    console.error('Get items error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// GET /api/items/:id
const getItemById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) return fail(res, 400, 'Invalid item ID');

    const item = await Item.findById(id).populate({ path: 'user', select: 'email', populate: { path: 'profile', select: 'fullName user' } }).lean();

    const isOwner = item && String(item.user?._id) === req.user.userId;

    // Unapproved posts are hidden from everybody except their owner
    if (!item || (item.reviewStatus !== 'approved' && !isOwner)) {
      return fail(res, 404, 'Item not found');
    }

    return res.status(200).json({ success: true, item: serializeItem(item) });
  } catch (error) {
    console.error('Get item error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// POST /api/items
const createItem = async (req, res) => {
  try {
    const body = req.body || {};

    if (!ITEM_TYPES.includes(body.type)) {
      return fail(res, 400, 'Type must be lost or found');
    }

    const { data, error } = validateItemFields(body, {
      requireAll: true,
      userId: req.user.userId,
    });

    if (error) return fail(res, 400, error);

    const item = await Item.create({
      ...data,
      type: body.type,
      status: getInitialStatus(body.type),
      reviewStatus: 'pending',
      user: req.user.userId,
    });

    await item.populate({ path: 'user', select: 'email', populate: { path: 'profile', select: 'fullName user' } });

    return res.status(201).json({
      success: true,
      message: 'Post submitted. It will be visible to others after admin approval.',
      item: serializeItem(item),
    });
  } catch (error) {
    if (error.name === 'ValidationError') return fail(res, 400, error.message);

    console.error('Create item error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// PUT /api/items/:id  (owner only)
const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!isValidId(id)) return fail(res, 400, 'Invalid item ID');

    const item = await Item.findById(id);

    if (!item) return fail(res, 404, 'Item not found');

    if (String(item.user) !== req.user.userId) {
      return fail(res, 403, 'You can only edit your own posts');
    }

    const { data, error } = validateItemFields(body, {
      requireAll: false,
      userId: req.user.userId,
    });

    if (error) return fail(res, 400, error);

    // Found posts: the owner can switch between found / returned.
    // Lost posts: the status is controlled by the system (missing -> found when a finder report is approved).
    const canChangeStatus = item.type === 'found' && body.status !== undefined;

    if (canChangeStatus && !STATUS_BY_TYPE.found.includes(body.status)) {
      return fail(res, 400, `Status must be one of: ${STATUS_BY_TYPE.found.join(', ')}`);
    }

    // If the content really changed, the post goes back to admin review
    const contentChanged =
      ['title', 'description', 'category', 'location', 'imageUrl'].some(
        (key) => data[key] !== undefined && data[key] !== item[key]
      ) ||
      (data.date !== undefined && toDateString(data.date) !== toDateString(item.date));

    const oldImage = item.imageUrl;

    Object.assign(item, data); // "type" and "user" are never changed

    if (canChangeStatus) item.status = body.status;

    if (contentChanged) {
      item.reviewStatus = 'pending';
      item.reviewedBy = null;
      item.reviewedAt = null;
    }

    await item.save();

    if (data.imageUrl !== undefined && oldImage && oldImage !== item.imageUrl) {
      await removeImageIfUnused(oldImage);
    }

    await item.populate({ path: 'user', select: 'email', populate: { path: 'profile', select: 'fullName user' } });

    return res.status(200).json({
      success: true,
      message: contentChanged
        ? 'Post updated. It will be visible again after admin approval.'
        : 'Post updated successfully',
      item: serializeItem(item),
    });
  } catch (error) {
    if (error.name === 'ValidationError') return fail(res, 400, error.message);

    console.error('Update item error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// DELETE /api/items/:id  (owner only)
const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) return fail(res, 400, 'Invalid item ID');

    const item = await Item.findById(id);

    if (!item) return fail(res, 404, 'Item not found');

    if (String(item.user) !== req.user.userId) {
      return fail(res, 403, 'You can only delete your own posts');
    }

    await deleteClaimsForItem(item._id);
    await item.deleteOne();

    await removeImageIfUnused(item.imageUrl);

    return res.status(200).json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete item error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

module.exports = { getItems, getItemById, createItem, updateItem, deleteItem };
