// Shared constants for Lost & Found items.
// Keep these in sync with Frontend/src/data/constants.js

const CATEGORIES = [
  'Electronics',
  'Accessories',
  'Documents & IDs',
  'Bags',
  'Clothing',
  'Books & Stationery',
  'Keys',
  'Other',
];

const ITEM_TYPES = ['lost', 'found'];

// Item progress status (what the user sees on the cards)
const ITEM_STATUSES = ['missing', 'found', 'returned'];

// Statuses a user can choose for his own post. Lost posts are controlled by the system:
// missing -> found (when an admin approves a finder report)
const STATUS_BY_TYPE = {
  lost: ['missing'],
  found: ['found', 'returned'],
};

const getInitialStatus = (type) => (type === 'lost' ? 'missing' : 'found');

// Admin moderation status (used for posts, claims)
const REVIEW_STATUSES = ['pending', 'approved', 'rejected'];

module.exports = {
  CATEGORIES,
  ITEM_TYPES,
  ITEM_STATUSES,
  STATUS_BY_TYPE,
  getInitialStatus,
  REVIEW_STATUSES,
};
