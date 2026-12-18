import { MoneyDeposited } from "../src/account/domain/events/money-deposited";
import { DomainEvent } from "../src/shared/domain/domain-event";
import { RootAggregate } from "../src/shared/domain/root-aggregate";

class TestRootAggregate extends RootAggregate {
    protected apply(event: DomainEvent): void {}

    public testRecord(event: DomainEvent) {
        this.record(event);
    }
}

describe("Root Aggregate", () => {
    let newAggregate: TestRootAggregate;
    beforeEach(() => {newAggregate = new TestRootAggregate("1");})
    it("Should record new events in the list", () => {
        expect(newAggregate.version).toBe(0);
        let event1 = new MoneyDeposited(2000);
        let event2 = new MoneyDeposited(3000);
        newAggregate.testRecord(event1);
        newAggregate.testRecord(event2);
        expect(newAggregate.newEvents.length).toBe(2);
    });
    it("Should clear the recorded events and increase the version number", () => {
        let event1 = new MoneyDeposited(2000);
        let event2 = new MoneyDeposited(3000);
        newAggregate.testRecord(event1);
        newAggregate.testRecord(event2);
        newAggregate.markEventsAsCommitted();
        expect(newAggregate.newEvents.length).toBe(0);
        expect(newAggregate.version).toBe(2);
    })
});
