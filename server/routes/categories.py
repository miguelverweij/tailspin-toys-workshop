# This module defines the API routes for game categories.
# It provides a single endpoint to list all categories for use in filter UIs.

from flask import jsonify, Response, Blueprint
from models import db, Category

# Create a Blueprint for categories routes
categories_bp = Blueprint('categories', __name__)


@categories_bp.route('/api/categories', methods=['GET'])
def get_categories() -> Response:
    """Return a list of all game categories."""
    categories = db.session.query(Category).order_by(Category.name).all()
    return jsonify([category.to_dict() for category in categories])
