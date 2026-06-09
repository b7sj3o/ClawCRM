from datetime import datetime 
from fastapi import Depends

from api.exceptions import NotFoundError, InsufficientStock
from api.repositories import ProductRepository
from api.repositories.sale import SaleRepository
from api.schemas.sale import SaleCreateDTO, SaleReadDTO
from api.core.auth import AuthUser

class SaleService:
    def __init__(self, repo: SaleRepository = Depends(), product_repo: ProductRepository = Depends()):
        self.repo = repo
        self.product_repo = product_repo

    async def list_sales(
        self,
        user: AuthUser,
        node_id: int|None,
        product_id: int|None,
        from_date: datetime|None,
        to_date: datetime|None
    ) -> list[SaleReadDTO]:
        now = datetime.now()

        if from_date and from_date > now: from_date = None
        if to_date and to_date > now: to_date = None

        sales = await self.repo.list_sales_for_org(
            user.org_id,
            node_id,
            product_id,
            from_date,
            to_date,
        )
        return [SaleReadDTO.model_validate(sale) for sale in sales]

    async def create_sale(self, payload: SaleCreateDTO, user: AuthUser) -> SaleReadDTO:
        product = await self.product_repo.get_product_by_id(payload.product_id, user.user_id)
            
        if not product:
            raise NotFoundError("Продукт", payload.product_id)

        if product.quantity < payload.quantity:
            raise InsufficientStock(product.quantity)

        data = payload.model_dump()
        data["org_id"] = user.org_id
        data["created_by"] = user.user_id

        sale = await self.repo.create_sale(data, product)

        return SaleReadDTO.model_validate(sale)
