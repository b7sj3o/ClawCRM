from datetime import datetime
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql import select

from api.db.models import Product, Sale, ProductNode
from api.deps import get_db
from api.utils.db import save_create


class SaleRepository:
    def __init__(self, db: AsyncSession = Depends(get_db)):
        self.db = db

    async def list_sales(self) -> list[Sale]:
        result = await self.db.scalars(select(Sale))
        return result.all()

    async def list_sales_for_org(
        self,
        org_id: str,
        node_id: int|None,
        product_id: int|None,
        from_date: datetime|None,
        to_date: datetime|None
    ) -> list[Sale]:
        stmt = (
            select(Sale)
            # .where(Sale.org_id == org_id)
        )

        if node_id is not None: 
            # Беремо parent_id CTE рекурсивно
            # Тут сама parent нода
            nodes_cte = (
                select(ProductNode.id)
                .where(ProductNode.id == node_id)
                .cte(name="nodes_hierarchy", recursive=True)
            )
            
            # Тут додаємо всіх дітей до нод, які вже в списку
            nodes_cte = nodes_cte.union_all(
                select(ProductNode.id)
                .where(ProductNode.parent_id == nodes_cte.c.id)
            )
            
            stmt = (
                stmt
                .where(Product.node_id.in_(select(nodes_cte.c.id)))
            )
        elif product_id is not None:
            stmt = stmt.where(Sale.product_id == product_id)

        result = await self.db.execute(stmt)
        return result.all()

    async def create_sale(self, data, product: Product) -> Sale:
        sale = Sale(**data)
        product.quantity -= data["quantity"]
        await save_create(self.db, sale)
        return sale