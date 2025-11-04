from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = 'add_inquiries_20251031'
down_revision = 'add_favorite_teachers_20251031'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'inquiries',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('content', sa.Text(), nullable=False),
        sa.Column('status', sa.Enum('open', 'answered', 'closed', name='inquirystatus'), server_default='open'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('NOW()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
    )


def downgrade() -> None:
    op.drop_table('inquiries')
    op.execute('DROP TYPE IF EXISTS inquirystatus')


