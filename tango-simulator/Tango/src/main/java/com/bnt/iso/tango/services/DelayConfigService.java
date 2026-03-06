package com.bnt.iso.tango.services;

import org.springframework.stereotype.Service;

import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class DelayConfigService {

    private final AtomicInteger timeoutSeconds = new AtomicInteger(0);
    private volatile boolean check = false;

    private final ReentrantLock globalDelayLock = new ReentrantLock(true);

    public int getTimeoutSeconds() {
        return Math.max(0, timeoutSeconds.get());
    }

    public boolean isCheck() {
        return check;
    }

    public void setTimeoutSeconds(int seconds, boolean check) {
        timeoutSeconds.set(Math.max(0, seconds));
        this.check = check;
    }

    public int claimSingleDelay() {
        return Math.max(0, timeoutSeconds.getAndSet(0));
    }

    public void applyGlobalDelay() throws InterruptedException {
        globalDelayLock.lock();
        try {
            int delay = timeoutSeconds.get();
            if (delay > 0) {
                timeoutSeconds.set(0);
                Thread.sleep(delay * 1000L);
            }
        } finally {
            globalDelayLock.unlock();
        }
    }
}
