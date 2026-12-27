export abstract class CorruptedStream extends Error{

    readonly streamId: string;

    constructor(message: string, streamId: string){
        super(message);
        this.name = this.constructor.name;
        this.streamId = streamId;
    }
}
