from flask import jsonify, Response, Blueprint, request
from models import db, Game, Publisher, Category
from sqlalchemy.orm import Query

# Create a Blueprint for games routes
games_bp = Blueprint('games', __name__)

def get_games_base_query() -> Query:
    """Return a base SQLAlchemy query joining Game with Publisher and Category."""
    return db.session.query(Game).join(
        Publisher, 
        Game.publisher_id == Publisher.id, 
        isouter=True
    ).join(
        Category, 
        Game.category_id == Category.id, 
        isouter=True
    )

@games_bp.route('/api/games', methods=['GET'])
def get_games() -> Response:
    """Return a list of games, optionally filtered by category_id and/or publisher_id."""
    games_query = get_games_base_query()

    # Apply optional filters from query parameters
    category_id = request.args.get('category_id', type=int)
    publisher_id = request.args.get('publisher_id', type=int)

    if category_id is not None:
        games_query = games_query.filter(Game.category_id == category_id)
    if publisher_id is not None:
        games_query = games_query.filter(Game.publisher_id == publisher_id)

    games_list = [game.to_dict() for game in games_query.all()]
    
    return jsonify(games_list)

@games_bp.route('/api/games/<int:id>', methods=['GET'])
def get_game(id: int) -> tuple[Response, int] | Response:
    """Return a single game by ID, or 404 if not found."""
    game_query = get_games_base_query().filter(Game.id == id).first()
    
    if not game_query: 
        return jsonify({"error": "Game not found"}), 404
    
    return jsonify(game_query.to_dict())
