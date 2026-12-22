import { IsInt, IsNotEmpty, IsPositive, Max } from "class-validator";
import { DomainEvent } from "../../../shared/domain/domain-event";

export class MoneyWithdrawn extends DomainEvent {
    readonly type = "MoneyWithdrawn";
    
    @IsInt()
    @IsNotEmpty()
    @IsPositive()
    @Max(Number.MAX_SAFE_INTEGER)
    readonly centsAmount: number;

    constructor(centsAmount: number) {
        super();
        this.centsAmount = centsAmount;
    }
}
