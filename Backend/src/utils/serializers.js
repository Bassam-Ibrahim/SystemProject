
// Convert database documents into the exact shape the React pages expect.

const toDateString = (value) =>
  value ? new Date(value).toISOString().slice(0, 10) : '';

const idOf = (value) =>
  String(value && value._id ? value._id : value);

// ----- User side -----

const serializeItem = (item) => {
  const owner = item.user;
  const populated =
    owner && typeof owner === 'object' && owner.profile?.fullName !== undefined;

  return {
    id: String(item._id),
    title: item.title,
    description: item.description,
    category: item.category,
    type: item.type,
    status: item.status,
    reviewStatus: item.reviewStatus,
    location: item.location,
    date: toDateString(item.date),
    imageUrl: item.imageUrl || '',
    owner: populated
      ? {
          id: idOf(owner),
          fullName: owner.profile?.fullName || '',
          email: owner.email,
        }
      : {
          id: idOf(owner),
          fullName: '',
          email: '',
        },
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

const serializeReview = (review) => ({
  id: String(review._id),
  rating: review.rating,
  comment: review.comment,
  author: {
    fullName: review.author?.profile?.fullName || 'Anonymous',
  },
  createdAt: review.createdAt,
});

// Claim on a FOUND post = ownership claim.
// Claim on a LOST post = "I found it" report.
const claimKindOf = (item) =>
  item?.type === 'lost' ? 'found-report' : 'ownership';

// Used by My Claims page.
// Both the claimant and the original post owner can see the claim.
const serializeMyClaim = (claim, currentUserId) => {
  const item = claim.item;
  const claimant = claim.claimant;
  const postOwner = item?.user;

  const claimantId = claimant?._id
    ? String(claimant._id)
    : String(claimant || '');

  const postOwnerId = postOwner?._id
    ? String(postOwner._id)
    : String(postOwner || '');

  const isClaimant = claimantId === String(currentUserId);
  const isPostOwner = postOwnerId === String(currentUserId);

  const myConfirmation = isClaimant
    ? claim.claimantConfirmedAt
    : claim.postOwnerConfirmedAt;

  const bothConfirmed =
    Boolean(claim.claimantConfirmedAt) &&
    Boolean(claim.postOwnerConfirmedAt);

  return {
    id: String(claim._id),
    status: claim.status,
    note: claim.proofDescription || '',
    evidenceImage: claim.evidenceImage || '',
    claimKind: claimKindOf(item),
    createdAt: claim.createdAt,

    role: isClaimant ? 'claimant' : 'post-owner',
    isClaimant,
    isPostOwner,

    canConfirmReturn:
      claim.status === 'approved' &&
      !claim.completedAt &&
      !myConfirmation &&
      (isClaimant || isPostOwner),

    claimantConfirmedAt: claim.claimantConfirmedAt || null,
    postOwnerConfirmedAt: claim.postOwnerConfirmedAt || null,
    completedAt: claim.completedAt || null,
    bothConfirmed,

    claimant: claimant && claimant.profile?.fullName
      ? {
          id: claimantId,
          fullName: claimant.profile?.fullName || '',
          phone: claimant.profile?.phone || '',
        }
      : null,

    postOwner: postOwner && postOwner.profile?.fullName
      ? {
          id: postOwnerId,
          fullName: postOwner.profile?.fullName || '',
          phone: postOwner.profile?.phone || '',
        }
      : null,

    item: item && item.title !== undefined
      ? {
          id: idOf(item),
          title: item.title,
          type: item.type,
          category: item.category,
          location: item.location,
          imageUrl: item.imageUrl || '',
          status: item.status,
        }
      : null,
  };
};

// ----- Admin side -----

const serializeAdminPost = (item) => ({
  id: String(item._id),
  title: item.title,
  category: item.category,
  type: item.type,
  status: item.reviewStatus,
  itemStatus: item.status,
  owner: item.user?.profile?.fullName || 'Unknown',
  email: item.user?.email || '',
  location: item.location,
  description: item.description,
  date: toDateString(item.date),
  image: item.imageUrl || null,
});

const serializeAdminClaim = (claim) => {
  const note = claim.proofDescription || '';
  const image = claim.evidenceImage || '';

  return {
    id: String(claim._id),
    claimant: claim.claimant?.profile?.fullName || 'Unknown',
    email: claim.claimant?.email || '',
    phone: claim.claimant?.profile?.phone || '',
    itemTitle: claim.item?.title || 'Deleted item',
    postType: claim.item?.type || '',
    claimKind: claimKindOf(claim.item),
    postOwner: claim.item?.user?.profile?.fullName || 'Unknown',
    category: claim.item?.category || '',
    location: claim.item?.location || '',
    submittedAt: claim.createdAt,
    status: claim.status,
    description: note || 'No description provided.',
    evidenceType: image ? 'image' : 'text',
    evidence: image || note || 'The claimant did not add a note.',

    postOwnerConfirmedAt: claim.postOwnerConfirmedAt || null,
    claimantConfirmedAt: claim.claimantConfirmedAt || null,
    completedAt: claim.completedAt || null,

    returnStatus: claim.completedAt
      ? 'completed'
      : claim.status === 'approved'
        ? 'waiting-for-confirmation'
        : claim.status,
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
