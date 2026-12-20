import { MoneyDeposited } from "../src/account/domain/events/money-deposited";
import { DomainEvent } from "../src/shared/domain/domain-event";
import { RootAggregate } from "../src/shared/domain/root-aggregate";

class TestRootAggregate extends RootAggregate {
    protected apply(event: DomainEvent): void {}

    public testRecord(event: DomainEvent) {
        this.record(event);
    }
}

const event1load = new MoneyDeposited(1000);
const event2load = new MoneyDeposited(3000);
const event3load = new MoneyDeposited(2000);
const eventsLoadTest: DomainEvent[] = [event1load, event2load, event3load ];

describe("Root Aggregate", () => {
    let newAggregate: TestRootAggregate;
    beforeEach(() => {newAggregate = new TestRootAggregate("1");})
    it("Should record new events in the list", () => {
        expect(newAggregate.version).toBe(0);
        let event1 = new MoneyDeposited(2000);
        let event2 = new MoneyDeposited(3000);
        newAggregate.testRecord(event1);
        newAggregate.testRecord(event2);
        expect(newAggregate.version).toBe(2);
    });
    it("Should clear the recorded events and increase the version number", () => {
        let event1 = new MoneyDeposited(2000);
        let event2 = new MoneyDeposited(3000);
        newAggregate.testRecord(event1);
        newAggregate.testRecord(event2);
        newAggregate.markEventsAsCommitted();
        expect(newAggregate.newEvents.length).toBe(0);
        expect(newAggregate.version).toBe(2);
    });
    it("Should load 3 events and the version should be 3", () => {
        newAggregate.loadFromHistory(eventsLoadTest);
        expect(newAggregate.version).toBe(3);
    });
    it("Should throw when loading history twice", () => {
        newAggregate.loadFromHistory(eventsLoadTest);
        expect(() => newAggregate.loadFromHistory(eventsLoadTest))
            .toThrow("Cannot load history into a non-pristine aggregate");
    });

    it("Should throw when loading history after recording new events", () => {
        newAggregate.testRecord(event1load);
        expect(() => newAggregate.loadFromHistory(eventsLoadTest))
            .toThrow("Cannot load history into a non-pristine aggregate");
    });
});
