<script lang="ts">

    const { authToken, description }: {
        authToken: string,
        description: string
    } = $props();

    let copyTimeout: ReturnType<typeof setTimeout> | undefined;
    let copyState: string | null = $state(null);

    async function copy() {

        try {
            await navigator.clipboard.writeText(authToken);
            copyState = 'success';
        } catch {
            copyState = 'error';
        }

        if (copyTimeout) clearTimeout(copyTimeout);
        copyTimeout = setTimeout(() => { copyState = null; }, 2000);

    }

    function select(event: FocusEvent) {
        const target = event.target;
        if (!(target instanceof HTMLInputElement)) return;
        target.select();
    }

</script>

<section class="auth-token">

    <p>{description}</p>

    <p class="token">
        <input type="text" readonly value={authToken} onfocus={select}>
        <button type="button" onclick={copy}>
            {#if copyState === 'success'}
                ✅ Copied
            {:else if copyState === 'error'}
                ❌ Failed
            {:else}
                📋 Copy
            {/if}
        </button>
    </p>

</section>
