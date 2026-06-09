from datetime import datetime
from fastapi import APIRouter, Depends
from fastapi.params import Query

from api.core.auth import AuthUser, get_current_user, require_create
from api.schemas.sale import SaleCreateDTO, SaleReadDTO
from api.services.sale import SaleService

router = APIRouter()


@router.get("/", response_model=list[SaleReadDTO])
async def list_sales(
    user: AuthUser = Depends(get_current_user),
    sale_service: SaleService = Depends(),
    node_id: int|None = None,
    product_id: int|None = None,
    from_date: datetime|None = None,
    to_date: datetime|None = None,
):
    return await sale_service.list_sales(
        user,
        node_id,
        product_id,
        from_date,
        to_date
    )


@router.post("/", response_model=SaleReadDTO)
async def create_sale(
    payload: SaleCreateDTO,
    user: AuthUser = Depends(get_current_user),
    sale_service: SaleService = Depends(),
):
    return await sale_service.create_sale(payload, user)
