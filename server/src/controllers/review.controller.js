import Review from '../models/Review.js';
import Product from '../models/Product.js';

export const addReview = async (req, res, next) => {
  const { productId, rating, comment } = req.body;
  try {
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const alreadyReviewed = await Review.findOne({
      product: productId,
      user: req.user.id
    });

    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'Product already reviewed by you' });
    }

    // Simplistic sentiment analyzer mock
    const lowerComment = comment.toLowerCase();
    let sentiment = 'neutral';
    if (lowerComment.includes('great') || lowerComment.includes('good') || lowerComment.includes('excellent') || lowerComment.includes('love') || lowerComment.includes('best') || rating >= 4) {
      sentiment = 'positive';
    } else if (lowerComment.includes('bad') || lowerComment.includes('worst') || lowerComment.includes('poor') || lowerComment.includes('terrible') || rating <= 2) {
      sentiment = 'negative';
    }

    const review = await Review.create({
      product: productId,
      user: req.user.id,
      userName: req.user.name,
      rating: Number(rating),
      comment,
      sentiment
    });

    res.status(201).json({ success: true, review });
  } catch (error) {
    next(error);
  }
};

export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};
