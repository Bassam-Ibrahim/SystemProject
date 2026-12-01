// Convert database documents into the exact shape the React pages expect.

const toDateString = (value) =>
  value ? new Date(value).toISOString().slice(0, 10) : '';

const idOf = (value) => String(value && value._id ? value._id : value);

// ----- User side -----

const serializeItem = (item) => {
  const owner = item.user;
  const populated = owner && typeof owner === 'object' && owner.fullName !== undefined;

  return {
    id: String(item._id),
    title: item.title,
    description: item.description,
    category: item.category,
    type: item.type,
    status: item.status, // missing | found | returned
    reviewStatus: item.reviewStatus, // pending | approved | rejected (admin moderation)
    location: item.location,
    date: toDateString(item.date),
    imageUrl: item.imageUrl || '',
    owner: populated
      ? { id: idOf(owner), fullName: owner.fullName, email: owner.email }
      : { id: idOf(owner), fullName: '', email: '' },
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

const serializeReview = (review) => ({
  id: String(review._id),
  rating: review.rating,
  comment: review.comment,
  author: { fullName: review.author?.fullName || 'Anonymous' },
  createdAt: review.createdAt,
});

const serializeMyClaim = (claim) => ({
  id: String(claim._id),
  status: claim.status,
  note: claim.proofDescription,
  createdAt: claim.createdAt,
  item:
    claim.item && claim.item.title !== undefined
      ? {
          id: idOf(claim.item),
          title: claim.item.title,
          category: claim.item.category,
          location: claim.item.location,
          imageUrl: claim.item.imageUrl || '',
          status: claim.item.status,
        }
      : null,
});

// ----- Admin side (matches ManagePosts.jsx / ManageClaims.jsx) -----

const serializeAdminPost = (item) => ({
  id: String(item._id),
  title: item.title,
  category: item.category,
  type: item.type,
  status: item.reviewStatus, // the admin table filters by moderation status
  itemStatus: item.status,
  owner: item.user?.fullName || 'Unknown',
  email: item.user?.email || '',
  location: item.location,
  description: item.description,
  date: toDateString(item.date),
  image: item.imageUrl || null,
});

const serializeAdminClaim = (claim) => {
  const note = claim.proofDescription || '';

  return {
    id: String(claim._id),
    claimant: claim.claimant?.fullName || 'Unknown',
    email: claim.claimant?.email || '',
    phone: claim.claimant?.phone || '',
    itemTitle: claim.item?.title || 'Deleted item',
    postType: claim.item?.type || '',
    postOwner: claim.item?.user?.fullName || 'Unknown',
    category: claim.item?.category || '',
    location: claim.item?.location || '',
    submittedAt: claim.createdAt,
    status: claim.status,
    description: note || 'No description provided.',
    evidenceType: 'text',
    evidence: note || 'The claimant did not add a note.',
  };
};

module.exports = {
  toDateString,
  serializeItem,
  serializeReview,
  serializeMyClaim,
  serializeAdminPost,
  serializeAdminClaim,
};
