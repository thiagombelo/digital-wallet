import { CorruptedStream } from "../../../shared/domain/errors/corrupted-stream";

export class UnknownEventError extends CorruptedStream {

    readonly eventType: string;

    constructor(streamId: string, eventType: string) {
        super(`Account cannot apply event type ${eventType}`, streamId);
        this.eventType = eventType;
    }
}
