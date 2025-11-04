from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = 'add_favorite_teachers_20251031'
down_revision = 'add_birth_time_20251031'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'favorite_teachers',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('teacher_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('NOW()')),
    )
    op.create_unique_constraint('uq_favorite_user_teacher', 'favorite_teachers', ['user_id', 'teacher_id'])


def downgrade() -> None:
    op.drop_constraint('uq_favorite_user_teacher', 'favorite_teachers', type_='unique')
    op.drop_table('favorite_teachers')


