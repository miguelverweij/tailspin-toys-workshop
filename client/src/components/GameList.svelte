<script lang="ts">
    import { onMount } from "svelte";
    import GameCard from "./GameCard.svelte";
    import GameFilters from "./GameFilters.svelte";
    import LoadingSkeleton from "./LoadingSkeleton.svelte";
    import ErrorMessage from "./ErrorMessage.svelte";
    import EmptyState from "./EmptyState.svelte";

    interface Game {
        id: number;
        title: string;
        description: string;
        publisher_name?: string;
        category_name?: string;
    }

    interface Filters {
        categoryId: number | null;
        publisherId: number | null;
    }

    let { games = $bindable([]) }: { games?: Game[] } = $props();
    let loading = $state(true);
    let error = $state<string | null>(null);
    let filters = $state<Filters>({ categoryId: null, publisherId: null });

    const readFiltersFromUrl = (): Filters => {
        const params = new URLSearchParams(window.location.search);
        const categoryId = params.get('category_id');
        const publisherId = params.get('publisher_id');
        return {
            categoryId: categoryId ? Number(categoryId) : null,
            publisherId: publisherId ? Number(publisherId) : null,
        };
    };

    const updateUrl = (activeFilters: Filters) => {
        const params = new URLSearchParams();
        if (activeFilters.categoryId !== null) {
            params.set('category_id', String(activeFilters.categoryId));
        }
        if (activeFilters.publisherId !== null) {
            params.set('publisher_id', String(activeFilters.publisherId));
        }
        const search = params.toString();
        const newUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname;
        history.pushState({}, '', newUrl);
    };

    const buildApiUrl = (activeFilters: Filters): string => {
        const params = new URLSearchParams();
        if (activeFilters.categoryId !== null) {
            params.set('category_id', String(activeFilters.categoryId));
        }
        if (activeFilters.publisherId !== null) {
            params.set('publisher_id', String(activeFilters.publisherId));
        }
        const query = params.toString();
        return query ? `/api/games?${query}` : '/api/games';
    };

    const fetchGames = async (activeFilters: Filters = filters) => {
        loading = true;
        error = null;
        try {
            const response = await fetch(buildApiUrl(activeFilters));
            if (response.ok) {
                games = await response.json();
            } else {
                error = `Failed to fetch data: ${response.status} ${response.statusText}`;
            }
        } catch (err) {
            error = `Error: ${err instanceof Error ? err.message : String(err)}`;
        } finally {
            loading = false;
        }
    };

    const handleFilterChange = (newFilters: Filters) => {
        filters = newFilters;
        updateUrl(filters);
        fetchGames(filters);
    };

    onMount(() => {
        filters = readFiltersFromUrl();
        fetchGames(filters);
    });
</script>

<div>
    <h2 class="text-2xl font-medium mb-6 text-slate-100">Featured Games</h2>

    <GameFilters bind:filters onFilterChange={handleFilterChange} />

    {#if loading}
        <LoadingSkeleton count={6} />
    {:else if error}
        <ErrorMessage {error} />
    {:else if games.length === 0}
        <EmptyState message="No games match the selected filters." />
    {:else}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="games-grid">
            {#each games as game (game.id)}
                <GameCard {game} />
            {/each}
        </div>
    {/if}
</div>