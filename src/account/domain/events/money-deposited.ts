import { IsInt, IsNotEmpty, IsNumber, IsPositive } from "class-validator";
import { DomainEvent } from "../../../shared/domain/domain-event";

export class MoneyDeposited extends DomainEvent{
    
    readonly type = "MoneyDeposited"

    @IsInt()
    @IsNotEmpty()
    @IsPositive()
    readonly centsAmount: number;

    constructor(centsAmount: number){
        super();
        this.centsAmount = centsAmount;
    }
}
