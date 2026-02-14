import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

const WATCHLIST_KEY = 'watchlist_ids';

type WatchlistContextType = {
    ids: string[];
    loading: boolean;
    toggle: (id: string) => Promise<void>;
    add: (id: string) => Promise<void>;
    remove: (id: string) => Promise<void>;
    isInWatchlist: (id: string) => boolean;
};

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
    const [ids, setIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const stored = await AsyncStorage.getItem(WATCHLIST_KEY);
                if (stored) {
                    setIds(JSON.parse(stored));
                }
            } catch (e) {
                console.warn('Failed to read watchlist', e);
            } finally {
                setLoading(false);
            }
        }
        void load();
    }, []);

    const persist = async (nextIds: string[]) => {
        setIds(nextIds);
        try {
            await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(nextIds));
        } catch (e) {
            console.warn('Failed to persist watchlist', e);
        }
    };

    const toggle = async (id: string) => {
        const exists = ids.includes(id);
        const next = exists ? ids.filter((x) => x !== id) : [...ids, id];
        await persist(next);
    };

    const remove = async (id: string) => {
        if (!ids.includes(id)) return;
        await persist(ids.filter((x) => x !== id));
    };

    const add = async (id: string) => {
        if (ids.includes(id)) return;
        await persist([...ids, id]);
    };

    const value = {
        ids,
        loading,
        toggle,
        add,
        remove,
        isInWatchlist: (id: string) => ids.includes(id),
    };

    return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
    const ctx = useContext(WatchlistContext);
    if (!ctx) {
        throw new Error('useWatchlist must be used within a WatchlistProvider');
    }
    return ctx;
}
