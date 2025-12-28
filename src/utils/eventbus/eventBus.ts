/**
 * Simple event bus
 */

import { generateKey } from "./eventBus-utils";

export type EventHandler<T> = (event: T, payload: any) => void;
export type EventBusOptions = { processCurrentEventOnSubscribe?: boolean };

/**
 * Interfaces
 */

export interface SubscriptionI {
  unsubscribe(): void;
}

export interface EventBusI<T> {
  fire(event: T, payload?: any): void;
  subscribe(handler: EventHandler<T>): SubscriptionI;
  unsubscribe(key: string): void;
}

export const defaultEventBusOptions: EventBusOptions = {
  processCurrentEventOnSubscribe: false,
};

/**
 * Implementation classes
 */

export class Subscription<T> implements SubscriptionI {
  private key: string;
  private eventBus: EventBusI<T>;

  constructor(event: EventBusI<T>, key: string) {
    this.eventBus = event;
    this.key = key;
  }

  unsubscribe() {
    this.eventBus.unsubscribe(this.key);
  }
}

export class EventBus<T> implements EventBusI<T> {
    private handlers: Map<string, EventHandler<T>> = new Map();
    private options: EventBusOptions;

    constructor(options: EventBusOptions = defaultEventBusOptions) {
        this.options = options;
    }

    fire(event: T, payload?: any): void {
        this.handlers.forEach((handler) => {
            handler(event, payload)
        });
    }

    subscribe(handler: EventHandler<T>): SubscriptionI {
        let key = generateKey(5);

        if (this.options.processCurrentEventOnSubscribe) {
            this.handlers.set(key, handler);
        } else {
            setTimeout(() => this.handlers.set(key, handler));
        }

        return new Subscription<T>(this, key);
    }

    unsubscribe(key: string): void {
        this.handlers.delete(key);
    }
}