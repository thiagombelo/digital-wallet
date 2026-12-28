import { IsInt, IsNotEmpty, IsPositive, Max } from "class-validator";
import { DomainEvent } from "../../../shared/domain/domain-event";

export class MoneyDeposited extends DomainEvent{
    
    readonly type = "MoneyDeposited"

    @IsInt()
    @IsNotEmpty()
    @IsPositive()
    @Max(Number.MAX_SAFE_INTEGER)
    readonly centsAmount: number;

    constructor(centsAmount: number){
        super();
        this.centsAmount = centsAmount;
    }
}
