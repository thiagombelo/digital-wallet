import { IsNotEmpty, IsString } from "class-validator";
import { DomainEvent } from "../../../shared/domain/domain-event";

export class AccountCreated extends DomainEvent{
    
    readonly type = "AccountCreated";

    @IsString()
    @IsNotEmpty()
    readonly ownerId: string;

    constructor(ownerId: string){
        super();
        this.ownerId = ownerId;
    }
}
