# This module contains unit tests for the /api/categories endpoint.
# It verifies listing, structure, and empty-database behavior.

import unittest
import json
from typing import Dict, Any
from flask import Flask, Response
from models import Category, db
from routes.categories import categories_bp


class TestCategoriesRoutes(unittest.TestCase):
    """Tests for the GET /api/categories endpoint."""

    TEST_DATA: Dict[str, Any] = {
        "categories": [
            {"name": "Strategy", "description": "Games that require strategic thinking"},
            {"name": "Card Game", "description": "Games played with cards or card mechanics"},
        ]
    }

    CATEGORIES_API_PATH: str = '/api/categories'

    def setUp(self) -> None:
        """Set up test client and in-memory database."""
        self.app = Flask(__name__)
        self.app.config['TESTING'] = True
        self.app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        self.app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

        self.app.register_blueprint(categories_bp)
        self.client = self.app.test_client()

        db.init_app(self.app)

        with self.app.app_context():
            db.create_all()
            self._seed_test_data()

    def tearDown(self) -> None:
        """Clean up the test database."""
        with self.app.app_context():
            db.session.remove()
            db.drop_all()
            db.engine.dispose()

    def _seed_test_data(self) -> None:
        """Seed categories into the test database."""
        categories = [Category(**cat) for cat in self.TEST_DATA["categories"]]
        db.session.add_all(categories)
        db.session.commit()

    def _get_response_data(self, response: Response) -> Any:
        """Parse JSON from a response."""
        return json.loads(response.data)

    def test_get_categories_success(self) -> None:
        """Test successful retrieval of all categories."""
        response = self.client.get(self.CATEGORIES_API_PATH)
        data = self._get_response_data(response)

        self.assertEqual(response.status_code, 200)
        self.assertIsInstance(data, list)
        self.assertEqual(len(data), len(self.TEST_DATA["categories"]))

    def test_get_categories_structure(self) -> None:
        """Test that each category has the required fields."""
        response = self.client.get(self.CATEGORIES_API_PATH)
        data = self._get_response_data(response)

        self.assertEqual(response.status_code, 200)
        required_fields = ['id', 'name', 'description', 'game_count']
        for field in required_fields:
            self.assertIn(field, data[0])

    def test_get_categories_empty_database(self) -> None:
        """Test that an empty database returns an empty list."""
        with self.app.app_context():
            db.session.query(Category).delete()
            db.session.commit()

        response = self.client.get(self.CATEGORIES_API_PATH)
        data = self._get_response_data(response)

        self.assertEqual(response.status_code, 200)
        self.assertIsInstance(data, list)
        self.assertEqual(len(data), 0)

    def test_get_categories_sorted_by_name(self) -> None:
        """Test that categories are returned sorted alphabetically by name."""
        response = self.client.get(self.CATEGORIES_API_PATH)
        data = self._get_response_data(response)

        names = [cat['name'] for cat in data]
        self.assertEqual(names, sorted(names))


if __name__ == '__main__':
    unittest.main()
