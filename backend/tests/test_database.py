
import database
from unittest.mock import patch


class FakeAdmin:
    def command(self, operation):
        return {"ok": 1}


class FakeClient:
    admin = FakeAdmin()


class FailedAdmin:
    def command(self, operation):
        raise Exception("Simulated database outage")


class FailedClient:
    admin = FailedAdmin()


def test_database_connection_success():
    with patch.object(database, "client", FakeClient()):
        assert database.check_database_connection() is True


def test_database_connection_failure():
    with patch.object(database, "client", FailedClient()):
        assert database.check_database_connection() is False
