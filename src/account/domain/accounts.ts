import { DomainEvent } from "../../shared/domain/domain-event";
import { RootAggregate } from "../../shared/domain/root-aggregate";
import { MoneyDeposited } from "./events/money-deposited";

export class Account extends RootAggregate {
    #balance: number;

    constructor(id: string) {
        super(id);
        this.#balance = 0;
    }

    protected apply(event: DomainEvent): void {
        if(event instanceof MoneyDeposited){
            this.#balance += event.centsAmount;
        }
    }

    public get balance(): number {
        return this.#balance;
    }
}
