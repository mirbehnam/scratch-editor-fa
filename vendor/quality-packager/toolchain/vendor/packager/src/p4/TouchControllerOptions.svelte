<script>
  import {_} from '../locales/';
  import {addControllerKey, controllerKeys, keyLabel, normalizeControllerKeys} from '../packager/touch-controller-options';

  export let controller;
  let selected = 'SPACE';
  $: keys = normalizeControllerKeys(controller.keys);
  $: available = controllerKeys.filter(key => !keys.some(item => item.key === key));
  $: if (available.length && !available.includes(selected)) selected = available[0];
  $: nextKeys = addControllerKey(keys, selected);

  const add = () => { controller.keys = nextKeys; };
  const remove = key => { controller.keys = keys.filter(item => item.key !== key); };
</script>

<div class="controller" role="group" aria-label={$_('embedded.controller')}>
  <label class="toggle">
    <input type="checkbox" bind:checked={controller.enabled}>
    <strong>{$_('embedded.controller')}</strong>
  </label>
  {#if controller.enabled}
    <div class="choices">
      <label><input type="checkbox" bind:checked={controller.left}> {$_('embedded.controllerLeft')}</label>
      <label><input type="checkbox" bind:checked={controller.right}> {$_('embedded.controllerRight')}</label>
      <label><input type="checkbox" bind:checked={controller.actions}> {$_('embedded.controllerActions')}</label>
    </div>
    {#if controller.actions}
      <div class="key-picker">
        <label>{$_('embedded.controllerKey')}
          <select dir="ltr" aria-label={$_('embedded.controllerKey')} bind:value={selected} disabled={keys.length >= 10}>
            {#each available as key}
              <option value={key}>{keyLabel(key)}</option>
            {/each}
          </select>
        </label>
        <button type="button" on:click={add} disabled={nextKeys === keys}>{$_('embedded.controllerAddKey')}</button>
      </div>
      <div class="keys" dir="ltr">
        {#each [...keys].sort((a, b) => a.cell - b.cell) as item (item.key)}
          <button type="button" on:click={() => remove(item.key)}
            aria-label={$_('embedded.controllerRemoveKey').replace('{key}', keyLabel(item.key))}>
            {keyLabel(item.key)} <span aria-hidden="true">×</span>
          </button>
        {/each}
      </div>
    {/if}
  {/if}
</div>

<style>
  .controller {
    box-sizing: border-box;
    max-width: 657px;
    margin: 12px auto;
    padding: 10px 14px;
    border: 1px solid var(--packager-border);
    border-radius: 8px;
    background: var(--packager-surface);
  }
  label { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; }
  .choices, .key-picker, .keys { display: flex; flex-wrap: wrap; gap: 6px 12px; }
  .choices { margin-block: 4px; }
  .keys { margin-block-start: 8px; }
  .keys button, .key-picker button, select { min-height: 32px; }
  .controller .keys button {
    background: var(--packager-background) !important;
    color: var(--packager-text);
    border: 1px solid var(--packager-border);
    padding-inline: 8px;
  }
  .key-picker button { border: 1px solid var(--packager-border); color: #17243a; }
  .key-picker button:disabled { opacity: .55; }
</style>
