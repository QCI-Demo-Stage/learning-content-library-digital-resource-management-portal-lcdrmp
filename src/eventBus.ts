import EventEmitter from 'eventemitter3';
import { MetadataChangeEvent } from './types';

export const METADATA_CHANGE_EVENT = 'metadata:change';

interface MetadataEvents {
  [METADATA_CHANGE_EVENT]: (data: MetadataChangeEvent) => void;
}

class MetadataEventBus extends EventEmitter<MetadataEvents> {}

export const metadataEventBus = new MetadataEventBus();
