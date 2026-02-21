"""Add UserSavedAnalyses model

Revision ID: 12f8fcfa4505
Revises: 9921e29f1af3
Create Date: 2026-01-29 19:56:32.147269

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '12f8fcfa4505'
down_revision: Union[str, None] = '9921e29f1af3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create user_saved_analyses table
    op.create_table(
        'user_saved_analyses',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('analysis_type', sa.String(length=50), nullable=False),
        sa.Column('parameters', sa.JSON(), nullable=False),
        sa.Column('results_summary', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], )
    )
    op.create_index(op.f('ix_user_saved_analyses_id'), 'user_saved_analyses', ['id'], unique=False)


def downgrade() -> None:
    # Drop user_saved_analyses table
    op.drop_index(op.f('ix_user_saved_analyses_id'), table_name='user_saved_analyses')
    op.drop_table('user_saved_analyses')
