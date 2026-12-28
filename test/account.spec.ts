import { Account } from "../src/account/domain/account";
import { EmptyHistoryError } from "../src/account/domain/errors/empty-history-error";
import { FirstEventNotAccountCreatedError } from "../src/account/domain/errors/first-event-not-account-created-error";
import { InsufficientBalanceError } from "../src/account/domain/errors/insufficient-balance-error";
import { MoneyDeposited } from "../src/account/domain/events/money-deposited";
import { MoneyWithdrawn } from "../src/account/domain/events/money-withdrawn";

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
});
