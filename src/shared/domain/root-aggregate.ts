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

    public get id(){
        return this.#id;
    }

    public get version(){
    return this.#version;
    }

    protected abstract apply(event: DomainEvent): void;

    protected record(event: DomainEvent){
        this.apply(event);
        this.#newEvents.push(event);
    }
}
