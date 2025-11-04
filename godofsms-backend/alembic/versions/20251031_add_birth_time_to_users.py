"""add birth_time to users and seed defaults

Revision ID: add_birth_time_20251031
Revises: 
Create Date: 2025-10-31
"""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_birth_time_20251031'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add column birth_time (TIME, nullable)
    op.add_column('users', sa.Column('birth_time', sa.Time(), nullable=True))
    # Seed existing users with a default arbitrary time (09:30:00)
    op.execute("UPDATE users SET birth_time = '09:30:00' WHERE birth_time IS NULL")


def downgrade() -> None:
    op.drop_column('users', 'birth_time')


