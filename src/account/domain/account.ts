import { EmptyError } from "rxjs";
import { DomainEvent } from "../../shared/domain/domain-event";
import { RootAggregate } from "../../shared/domain/root-aggregate";
import { InsufficientBalanceError } from "./errors/insufficient-balance-error";
import { MoneyDeposited } from "./events/money-deposited";
import { MoneyWithdrawn } from "./events/money-withdrawn";
import { EmptyHistoryError } from "./errors/empty-history-error";
import { AccountCreated } from "./events/account-created";
import { FirstEventNotAccountCreatedError } from "./errors/first-event-not-account-created-error";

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
        if(event instanceof MoneyWithdrawn){
            this.#balance -= event.centsAmount;
        }
    }

    public get balance(): number {
        return this.#balance;
    }

    public static fromHistory(streamId: string, events: readonly DomainEvent[]): Account{
        if(events.length === 0) throw new EmptyHistoryError(streamId);
        if(!(events[0] instanceof AccountCreated)) throw new FirstEventNotAccountCreatedError(streamId, events[0].type);
        return new Account(streamId);
    }

    withdraw(amount: number){
        if(!Number.isSafeInteger(amount) || amount <= 0) throw new Error("Withdrawn amount must be a positive integer (in cents)");
        if(amount > this.#balance) throw new InsufficientBalanceError(amount, this.#balance);
        const withdrawnAmount = new MoneyWithdrawn(amount);
        this.record(withdrawnAmount);
    }

    deposit(amount: number) {
        if(!Number.isSafeInteger(amount) || amount <= 0) throw new Error("Deposit amount must be a positive integer (in cents)");
        const depositedAmount = new MoneyDeposited(amount);
        this.record(depositedAmount);
    }
}
