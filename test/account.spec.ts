import { Account } from "../src/account/domain/account";
import { AccountCreatedRepeatedInStreamError } from "../src/account/domain/errors/account-created-repeated-in-stream-error";
import { EmptyHistoryError } from "../src/account/domain/errors/empty-history-error";
import { FirstEventNotAccountCreatedError } from "../src/account/domain/errors/first-event-not-account-created-error";
import { InsufficientBalanceError } from "../src/account/domain/errors/insufficient-balance-error";
import { NotAccountOwnerError } from "../src/account/domain/errors/not-account-owner-error";
import { UnknownEventError } from "../src/account/domain/errors/unknown-event-error";
import { AccountCreated } from "../src/account/domain/events/account-created";
import { MoneyDeposited } from "../src/account/domain/events/money-deposited";
import { MoneyWithdrawn } from "../src/account/domain/events/money-withdrawn";
import { DomainEvent } from "../src/shared/domain/domain-event";

class RandomEvent extends DomainEvent {
    type = "RandomEvent";

    constructor(){
        super();
    }
}


describe("Account", () => {
    let testAccount: Account;
    beforeEach(() => {testAccount = new Account("1")});
    it("Should create a new account with 0 balance", () => {
        expect(testAccount.balance).toBe(0);
    });
    it("Should add the value of 2 deposits to the balance", () => {
        const moneyTest1 = new MoneyDeposited(2000);
        const moneyTest2 = new MoneyDeposited(1500);
        testAccount.loadFromHistory([moneyTest1, moneyTest2]);
        expect(testAccount.balance).toBe(3500);
        expect(testAccount.version).toBe(2);
    });
    it("Should create a valid deposit", () => {
        testAccount.deposit(2000);
        expect(testAccount.balance).toBe(2000);
        expect(testAccount.version).toBe(0);
        expect(testAccount.newEvents[0]).toBeInstanceOf(MoneyDeposited);
        expect(testAccount.newEvents[0]).toMatchObject({
            type: "MoneyDeposited",
            centsAmount: 2000,
        });
    });
    it.each([0, -5, NaN, 3.5])("should deny the deposit of %p", (amount) => {
        expect(() => testAccount.deposit(amount)).toThrow();
        expect(testAccount.newEvents.length).toBe(0);
        expect(testAccount.balance).toBe(0);
    });
    it("Should withdraw the money from the account", () => {
        testAccount.deposit(5000);
        testAccount.withdraw(3000);
        expect(testAccount.balance).toBe(2000);
        expect(testAccount.newEvents[1]).toBeInstanceOf(MoneyWithdrawn);
        expect(testAccount.newEvents[1]).toMatchObject({
            type: "MoneyWithdrawn",
            centsAmount: 3000,
        });
    });
    it("Should throw InsufficientBalanceError", () => {
        testAccount.deposit(1000);
        expect(() => testAccount.withdraw(3000)).toThrow(InsufficientBalanceError);
        expect(testAccount.balance).toBe(1000);
    });
    it("Should withdraw all the money from the account", () => {
        testAccount.deposit(4000);
        testAccount.withdraw(4000);
        expect(testAccount.balance).toBe(0);
    });
    it.each([0, -5, NaN, 3.5])("Should deny the %p withdrawn without reducing the balance", (amount) => {
        testAccount.deposit(4000);
        expect(() => testAccount.withdraw(amount)).toThrow();
        expect(testAccount.balance).toBe(4000);
        expect(testAccount.newEvents.length).toBe(1);
    });
    it("Should throw EmptyHistoryError", () => {
        let error: unknown;
        try{
            Account.fromHistory("account-1", [])
        } catch(e){
            error = e;
        }
        expect(error).toBeInstanceOf(EmptyHistoryError);
        expect((error as EmptyHistoryError).streamId).toBe("account-1");
    });
    it("Should throw FirstEventNotAccountCreatedError", () => {
        let error: unknown;
        try{
            Account.fromHistory("account-1", [new MoneyDeposited(4000)]);
        } catch(e){
            error = e;
        }
        expect(error).toBeInstanceOf(FirstEventNotAccountCreatedError);
        expect((error as FirstEventNotAccountCreatedError).streamId).toBe("account-1");
        expect((error as FirstEventNotAccountCreatedError).eventType).toBe("MoneyDeposited");
    });
    it("Should throw AccountCreatedRepeatedInStream", () => {
        let error: unknown;
        try{
            Account.fromHistory("user-1", [new AccountCreated("user-1"), new MoneyDeposited(1000), new AccountCreated("user-1")]);
        } catch (e) {
            error = e;
        }
        expect(error).toBeInstanceOf(AccountCreatedRepeatedInStreamError);
        expect((error as AccountCreatedRepeatedInStreamError).streamId).toBe("user-1");
        expect((error as AccountCreatedRepeatedInStreamError).position).toBe(3);
    });
    it("Should create a valid account with events", () => {
        const account = Account.fromHistory("account-1", [new AccountCreated("user-1"), new MoneyDeposited(4000)]);
        expect(account.balance).toBe(4000);
        expect(account.version).toBe(2);
        expect(account.newEvents.length).toBe(0);
        expect(account.ownerId).toBe("user-1");
    });
    it("Should create an Account", () => {
        const account = Account.create("account-1", "user-1");
        expect(account.ownerId).toBe("user-1");
        expect(account.balance).toBe(0);
        expect(account.newEvents.length).toBe(1);
        expect(account.newEvents[0]).toBeInstanceOf(AccountCreated);
        expect(account.version).toBe(0);
        expect(account.newEvents[0]).toMatchObject({
            type: "AccountCreated",
            ownerId: "user-1",
        });
    });
    it("Should throw UnknownEventError", () => {
        let error: unknown;
        try{
        Account.fromHistory("account-1", [new AccountCreated("owner-1"), new RandomEvent()]);
        } catch(e) {
            error = e;
        }
        expect(error).toBeInstanceOf(UnknownEventError);
        expect((error as UnknownEventError).streamId).toBe("account-1");
        expect((error as UnknownEventError).eventType).toBe("RandomEvent");
    });
    it("Should throw NotAccountOwnerError not InsufficientBalance", () => {
        let error: unknown;
        const account = Account.create("account-1", "owner-1");
        try{
            account.withdraw(2000, "owner-2");
        } catch(e) {
            error = e;
        }
        expect(error).toBeInstanceOf(NotAccountOwnerError);
        expect((error as NotAccountOwnerError).accountId).toBe("account-1");
        expect((error as NotAccountOwnerError).requesterId).toBe("owner-2");
        expect(account.balance).toBe(0);
        expect(account.newEvents[0]).toMatchObject({
            type: "AccountCreated",
            ownerId: "owner-1",
        });
        expect(account.newEvents.length).toBe(1);
        expect((error as NotAccountOwnerError).message).not.toContain("owner-1");
        expect((error as NotAccountOwnerError).message).not.toContain("owner-2");
        expect((error as NotAccountOwnerError).message).not.toContain("account-1");
    });
    it("Should throw NotAccountOwnerError", () => {
        let error: unknown;
        let account = Account.create("account-1", "owner-1");
        account.deposit(4000);
        try{
            account.withdraw(2000, "owner-2");
        } catch (e) {
            error = e;
        }
        expect(error).toBeInstanceOf(NotAccountOwnerError);
        expect((error as NotAccountOwnerError).requesterId).toBe("owner-2");
        expect((error as NotAccountOwnerError).accountId).toBe("account-1");
    });
    it.each([0, -5, NaN, 3.5])("Should throw NotAccountOwnerError even with an invalid input %s", (amount) => {
        let error: unknown;
        const account = Account.create("account-1", "owner-1");
        try{
            account.withdraw(amount, "owner-2")
        } catch(e) {
            error = e;
        }
        expect(error).toBeInstanceOf(NotAccountOwnerError);
        expect((error as NotAccountOwnerError).requesterId).toBe("owner-2");
        expect((error as NotAccountOwnerError).accountId).toBe("account-1");
    });
});
