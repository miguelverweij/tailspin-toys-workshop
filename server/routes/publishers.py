# This module defines the API routes for game publishers.
# It provides a single endpoint to list all publishers for use in filter UIs.

from flask import jsonify, Response, Blueprint
from models import db, Publisher

# Create a Blueprint for publishers routes
publishers_bp = Blueprint('publishers', __name__)


@publishers_bp.route('/api/publishers', methods=['GET'])
def get_publishers() -> Response:
    """Return a list of all game publishers."""
    publishers = db.session.query(Publisher).order_by(Publisher.name).all()
    return jsonify([publisher.to_dict() for publisher in publishers])
