<script lang="ts">
  // Dev showcase (`pnpm dev`). The full component reference is the docs site
  // (`pnpm docs:dev` in documentation/) and Storybook (`pnpm storybook`); this page is a
  // quick live check of both design axes on the content components, with the real
  // theme.css loaded. It boots in sm/dark because it models the hub (DESIGN.md).
  import '../styles/theme.scss'
  import {
    applyDesignConfig,
    Avatar,
    Badge,
    Card,
    Container,
    EmptyState,
    Heading,
    Icon,
    SegmentedControl,
    ServiceCard,
    type IconName,
  } from '$lib'

  let theme = $state('dark')
  let sizeVariant = $state('sm')

  $effect(() => {
    applyDesignConfig({
      theme: theme as 'dark' | 'light',
      sizeVariant: sizeVariant as 'sm' | 'md' | 'lg',
    })
  })

  const tones = ['brand', 'neutral', 'positive', 'caution', 'critical', 'info'] as const
  const people = [
    'Ada Lovelace',
    'Grace Hopper',
    'Alan Turing',
    'Edsger Dijkstra',
    'Barbara Liskov',
  ]
  const icons: IconName[] = ['grid', 'activity', 'database', 'logs', 'terminal', 'settings', 'user']
  const checkedAt = new Date(Date.now() - 42_000)
</script>

<svelte:head>
  <title>dssoca · showcase</title>
</svelte:head>

<Container page>
  <header class="head">
    <Heading>dssoca</Heading>
    <p class="lead">
      Svelte 5 design system. Full reference: <code>pnpm docs:dev</code> (in
      <code>documentation/</code>) and <code>pnpm storybook</code>.
    </p>
    <div class="axes">
      <SegmentedControl
        label="Theme"
        bind:value={theme}
        options={[
          { value: 'dark', label: 'dark' },
          { value: 'light', label: 'light' },
        ]}
      />
      <SegmentedControl
        label="Size"
        bind:value={sizeVariant}
        options={[
          { value: 'sm', label: 'sm' },
          { value: 'md', label: 'md' },
          { value: 'lg', label: 'lg' },
        ]}
      />
    </div>
  </header>

  <section aria-labelledby="sc-services">
    <h2 id="sc-services">Services</h2>
    <div class="ss-svc-grid">
      <ServiceCard
        name="jellyfin"
        host="media.home:8096"
        latency="12ms"
        spark={[14, 12, 13, 11, 12, 15, 12, 11, 12, 13]}
        updatedAt={checkedAt}
        href="#sc-services"
      />
      <ServiceCard
        name="postgres"
        host="db.home:5432"
        status="deg"
        latency="184ms"
        spark={[20, 24, 31, 58, 96, 140, 184]}
        updatedAt={checkedAt}
      />
      <ServiceCard name="backup" host="nas.home" status="down" />
      <ServiceCard name="caddy" host=":80 :443" loading />
    </div>
  </section>

  <section aria-labelledby="sc-content">
    <h2 id="sc-content">Content</h2>
    <div class="grid">
      <Card title="Badges" meta="6 tones">
        <div class="row">
          {#each tones as tone (tone)}
            <Badge {tone} dot>{tone}</Badge>
          {/each}
          <Badge tone="critical" count={128} label="128 failed jobs" />
        </div>
      </Card>
      <Card title="Avatars" meta="{people.length} people">
        <div class="row">
          {#each people as name (name)}
            <Avatar {name} />
          {/each}
        </div>
      </Card>
      <Card title="Icons" meta="built-in set">
        <div class="row">
          {#each icons as name (name)}
            <Icon {name} title={name} />
          {/each}
        </div>
      </Card>
      <Card>
        <EmptyState
          compact
          headingLevel={3}
          variant="no-results"
          title="No logs match"
          message="Clear the level filter or widen the time range."
        />
      </Card>
    </div>
  </section>
</Container>

<style>
  .head {
    margin-block-end: var(--ss-s-8);
  }
  .lead {
    color: var(--ss-fg-muted);
    max-inline-size: 60ch;
  }
  .axes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ss-gap);
  }
  section {
    margin-block-end: var(--ss-s-8);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: var(--ss-gap);
    align-items: start;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ss-gap-sm);
  }
</style>
