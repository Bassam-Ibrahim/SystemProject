const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { removeItemImage } = require('./helpers');

// Delete a cloud or legacy image only if no post and no claim still uses it
// (one evidence photo can be shared by several claims sent together).
const removeImageIfUnused = async (imageUrl) => {
  if (!imageUrl) return;

  const [usedByItem, usedByClaim] = await Promise.all([
    Item.exists({ imageUrl }),
    Claim.exists({ evidenceImage: imageUrl }),
  ]);

  if (!usedByItem && !usedByClaim) await removeItemImage(imageUrl);
};

// Delete all claims of a post, then clean up their evidence photos
const deleteClaimsForItem = async (itemId) => {
  const claims = await Claim.find({ item: itemId }).select('evidenceImage').lean();

  await Claim.deleteMany({ item: itemId });

  for (const claim of claims) {
    await removeImageIfUnused(claim.evidenceImage);
  }
};

module.exports = { removeImageIfUnused, deleteClaimsForItem };
