<script lang="ts">
    import type { PageProps } from './$types';
    import AuthToken from '../AuthToken.svelte';

    const { data, form }: PageProps = $props();
    // svelte-ignore state_referenced_locally
    const { authToken } = data;
    // svelte-ignore state_referenced_locally
    const error = form?.error;

</script>

<svelte:head>
    <title>Login - AK Automated Uploader</title>
</svelte:head>

<header id="login-header">
    <img src="/logo.svg" alt="AK Automated Uploader logo" width="150">
    <h1>AK Automated Uploader</h1>
</header>

<main id="login">

    <h2>Login</h2>

    {#if authToken}
        <AuthToken
            {authToken}
            description="Keep this token in a safe place. Use it below to log in. After you log in, it won't be shown to you again."
        />
    {/if}

    <section class="login">

        <form action="" method="post">

            {#if error}
                <p class="error">❌ {error}</p>
            {/if}
    
            <p>
                <label for="login-token">Login token:</label>
                <input type="password" id="login-token" name="password" autocomplete="current-password">
            </p>

            <p><button type="submit">🔑 Log in</button></p>
        
        </form>

    </section>

</main>