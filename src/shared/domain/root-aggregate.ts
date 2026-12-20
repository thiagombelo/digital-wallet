import { DomainEvent } from "./domain-event";

export  abstract class RootAggregate {
    #id: string;
    #version: number;
    #newEvents: DomainEvent[];

    constructor( id: string ){
        this.#id = id;
        this.#version = 0;
        this.#newEvents = [];
    }

    public get id(): string{
        return this.#id;
    }

    public get version(): number{
        return this.#version;
    }

    public get newEvents(): readonly DomainEvent[]{
        let newList = [...this.#newEvents];
        return newList;
    }

    protected abstract apply(event: DomainEvent): void;

    protected record(event: DomainEvent){
        this.apply(event);
        this.#newEvents.push(event);
    }

    public markEventsAsCommitted() {
        this.#version = this.version + this.#newEvents.length;
        this.#newEvents = []; 
    }

    public loadFromHistory(events: readonly DomainEvent[]) {
        if(this.#version !== 0 || this.#newEvents.length > 0) throw new Error("Cannot load history into a non-pristine aggregate");
        for(const event of events) {
            this.apply(event);
            this.#version += 1;
        }
    }
}
