<script lang="ts">
    /**
     * GameFilters component — provides category and publisher dropdown filters.
     * Fetches available options from the API and calls onFilterChange when
     * the user changes a selection. Exposes a clear() method via $props binding.
     */

    interface FilterOption {
        id: number;
        name: string;
    }

    interface Filters {
        categoryId: number | null;
        publisherId: number | null;
    }

    let {
        filters = $bindable<Filters>({ categoryId: null, publisherId: null }),
        onFilterChange,
    }: {
        filters?: Filters;
        onFilterChange: (filters: Filters) => void;
    } = $props();

    let categories = $state<FilterOption[]>([]);
    let publishers = $state<FilterOption[]>([]);

    const loadOptions = async () => {
        const [catRes, pubRes] = await Promise.all([
            fetch('/api/categories'),
            fetch('/api/publishers'),
        ]);
        if (catRes.ok) categories = await catRes.json();
        if (pubRes.ok) publishers = await pubRes.json();
    };

    const handleCategoryChange = (e: Event) => {
        const value = (e.target as HTMLSelectElement).value;
        filters = { ...filters, categoryId: value ? Number(value) : null };
        onFilterChange(filters);
    };

    const handlePublisherChange = (e: Event) => {
        const value = (e.target as HTMLSelectElement).value;
        filters = { ...filters, publisherId: value ? Number(value) : null };
        onFilterChange(filters);
    };

    const clearFilters = () => {
        filters = { categoryId: null, publisherId: null };
        onFilterChange(filters);
    };

    const hasActiveFilters = $derived(
        filters.categoryId !== null || filters.publisherId !== null
    );

    $effect(() => {
        loadOptions();
    });
</script>

<div class="flex flex-wrap gap-4 mb-6 items-end" data-testid="game-filters">
    <div class="flex flex-col gap-1">
        <label for="category-filter" class="text-sm font-medium text-slate-300">
            Category
        </label>
        <select
            id="category-filter"
            class="bg-slate-700 text-slate-100 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            aria-label="Filter by category"
            value={filters.categoryId ?? ''}
            onchange={handleCategoryChange}
            data-testid="category-filter"
        >
            <option value="">All Categories</option>
            {#each categories as category (category.id)}
                <option value={category.id}>{category.name}</option>
            {/each}
        </select>
    </div>

    <div class="flex flex-col gap-1">
        <label for="publisher-filter" class="text-sm font-medium text-slate-300">
            Publisher
        </label>
        <select
            id="publisher-filter"
            class="bg-slate-700 text-slate-100 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            aria-label="Filter by publisher"
            value={filters.publisherId ?? ''}
            onchange={handlePublisherChange}
            data-testid="publisher-filter"
        >
            <option value="">All Publishers</option>
            {#each publishers as publisher (publisher.id)}
                <option value={publisher.id}>{publisher.name}</option>
            {/each}
        </select>
    </div>

    {#if hasActiveFilters}
        <button
            class="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg transition-colors duration-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            onclick={clearFilters}
            data-testid="clear-filters-button"
            aria-label="Clear all filters"
        >
            Clear Filters
        </button>
    {/if}
</div>
