import { DomainEvent } from "../../shared/domain/domain-event";
import { RootAggregate } from "../../shared/domain/root-aggregate";
import { InsufficientBalanceError } from "./errors/insufficient-balance-error";
import { MoneyDeposited } from "./events/money-deposited";
import { MoneyWithdrawn } from "./events/money-withdrawn";
import { EmptyHistoryError } from "./errors/empty-history-error";
import { AccountCreated } from "./events/account-created";
import { FirstEventNotAccountCreatedError } from "./errors/first-event-not-account-created-error";
import { AccountCreatedRepeatedInStreamError } from "./errors/account-created-repeated-in-stream-error";
import { UnknownEventError } from "./errors/unknown-event-error";
import { NotAccountOwnerError } from "./errors/not-account-owner-error";

export class Account extends RootAggregate {
    #balance: number;
    #ownerId!: string;

    private constructor(id: string) {
        super(id);
        this.#balance = 0;
    }

    protected apply(event: DomainEvent): void {
        if(event instanceof MoneyDeposited){
            this.#balance += event.centsAmount;
        }
        else if(event instanceof MoneyWithdrawn){
            this.#balance -= event.centsAmount;
        }
        else if(event instanceof AccountCreated) {
            this.#ownerId = event.ownerId;
        }
        else{
            throw new UnknownEventError(this.id, event.type);
        }
    }

    public get balance(): number {
        return this.#balance;
    }

    public get ownerId(): string {
        return this.#ownerId;
    }

    public static fromHistory(streamId: string, events: readonly DomainEvent[]): Account{
        if(events.length === 0) throw new EmptyHistoryError(streamId);
        if(!(events[0] instanceof AccountCreated)) throw new FirstEventNotAccountCreatedError(streamId, events[0].type);
        for(let i = 1; i < events.length; i++){
            if(events[i] instanceof AccountCreated) throw new AccountCreatedRepeatedInStreamError(streamId, i+1);
        }
        const account = new Account(streamId);
        account.loadFromHistory(events);
        return account;
    }

    static create(streamId: string, ownerId: string): Account {
        const account = new Account(streamId);
        account.record(new AccountCreated(ownerId));
        return account;
    }

    withdraw(amount: number, requesterId: string){
        if(!Number.isSafeInteger(amount) || amount <= 0) throw new Error("Withdrawn amount must be a positive integer (in cents)");
        if(this.#ownerId !== requesterId) throw new NotAccountOwnerError(this.id, requesterId);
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
