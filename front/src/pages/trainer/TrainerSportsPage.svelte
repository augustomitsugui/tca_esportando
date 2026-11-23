<script>
  import { api, errorMessage } from '../../services/api.js';
  import { toast } from '../../stores/toast.js';
  import { session } from '../../stores/auth.js';
  import { resources } from '../../config/resources.js';
  import ResourceManager from '../../components/features/ResourceManager.svelte';
  import Button from '../../components/ui/Button.svelte';
  import Modal from '../../components/ui/Modal.svelte';
  import Alert from '../../components/ui/Alert.svelte';
  import SelectField from '../../components/ui/SelectField.svelte';
  import TextField from '../../components/ui/TextField.svelte';
  import TextArea from '../../components/ui/TextArea.svelte';

  const NEW = '__new__';
  const config = { ...resources.treinadorEsportes, create: false };

  let manager;
  let open = false;
  let available = [];
  let mine = [];
  let choice = '';
  let nome = '';
  let descricao = '';
  let error = '';
  let saving = false;

  const norm = (s) => s.trim().toLowerCase();

  async function openModal() {
    choice = '';
    nome = '';
    descricao = '';
    error = '';
    open = true;
    [available, mine] = await Promise.all([
      api.get('/esportes/disponiveis').catch(() => []),
      api.get('/esportes').catch(() => []),
    ]);
  }

  $: options = [
    ...available.map((e) => ({ value: e.id, label: e.nome })),
    { value: NEW, label: '➕ Novo esporte…' },
  ];
  $: isNew = choice === NEW;
  $: duplicate =
    isNew && nome.trim() !== '' && [...available, ...mine].some((e) => norm(e.nome) === norm(nome));
  $: canSave = isNew ? nome.trim() !== '' && !duplicate : choice !== '';

  async function save() {
    saving = true;
    error = '';
    try {
      if (isNew) {
        await api.post('/esportes', { nome: nome.trim(), descricao: descricao.trim() || null });
        toast.success('Novo esporte criado!');
      } else {
        await api.post(`/esportes/${choice}/adotar`);
        toast.success('Esporte adicionado!');
      }
      open = false;
      manager.reload();
    } catch (err) {
      error = errorMessage(err);
    } finally {
      saving = false;
    }
  }
</script>

<ResourceManager bind:this={manager} {config} user={$session.user}>
  <Button slot="header-actions" icon="add" on:click={openModal}>Adicionar esporte</Button>
</ResourceManager>

<Modal {open} title="Adicionar esporte" icon="add_circle" on:close={() => (open = false)}>
  <div class="space-y-4">
    <Alert message={error} />
    <SelectField label="Esporte" bind:value={choice} {options} placeholder="Escolha um esporte ou crie um novo" />
    {#if isNew}
      <TextField label="Nome" bind:value={nome} maxlength={100} required />
      {#if duplicate}<Alert message="Esse esporte já existe! Escolha-o na lista acima." />{/if}
      <TextArea label="Descrição" bind:value={descricao} maxlength={1024} />
    {/if}
  </div>
  <svelte:fragment slot="footer">
    <Button variant="ghost" on:click={() => (open = false)}>Cancelar</Button>
    <Button loading={saving} icon="check" disabled={!canSave} on:click={save}>Salvar</Button>
  </svelte:fragment>
</Modal>
