<script setup>
import { computed } from 'vue';
import { findNavigationItem } from '@/lib/docsNavigation';
import CodeExample from '@/components/docs/CodeExample.vue';
import DocsLink from '@/components/docs/DocsLink.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';

const props = defineProps({
    page: { type: Object, required: true },
    navigation: { type: Array, required: true },
});

const referenceHref = computed(
    () => findNavigationItem(props.navigation, 'maintainer/configuration/reference').href,
);
const privateKeyCommand = String.raw`vendor/bin/maintainer ssh:key`;
const publicKeyCommand = String.raw`vendor/bin/maintainer ssh:public`;
const sshHelpersExample = String.raw`$privateKey = maintainer_ssh_key();
$publicKey = maintainer_ssh_public_key();`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <ProseSection id="generate-the-identity" title="Configure the identity">
            <p>
                From a Laravel application root with a valid <code>APP_KEY</code>, run
                <code>vendor/bin/maintainer config:publish</code> and select
                <strong>Maintainer secrets</strong>.
            </p>
            <p>
                The following key setup options are available in Maintainer 1.14.6 and later. Check
                that <code>vendor/bin/maintainer ssh:public --help</code> lists
                <code>--raw</code> before using them.
            </p>
            <ul>
                <li>
                    Choose <strong>Generate a new key</strong> to create an OpenSSH Ed25519
                    identity. Accept the prefilled <code>deployer@{username}</code> comment or edit
                    it. The value uses your local username, with <code>deployer@local</code> as a
                    fallback.
                </li>
                <li>
                    Choose <strong>Import an existing private key</strong> and enter the path to an
                    OpenSSH Ed25519 private key without a passphrase. For example, use
                    <code>~/.ssh/id_ed25519</code>. A rejected file leaves existing secrets intact.
                </li>
            </ul>
            <p>
                Maintainer stores the encrypted private key under <code>ssh_key</code>. The
                distributed secrets template defaults to <code>APP_KEY</code> and does not read a
                custom key from an existing project secrets override.
            </p>
            <p>
                The key defaults to <code>APP_KEY</code> and may use Laravel's conventional
                <code>base64:</code> representation. See the
                <DocsLink :href="referenceHref + '#secrets'">Configuration Reference</DocsLink>
                for the complete secrets format.
            </p>
            <p>
                Laravel packages skip identity setup because they do not normally provide
                <code>APP_KEY</code>. Their secrets template retains nullable <code>key</code> and
                <code>ssh_key</code> values. The display commands and automatic injection of the
                Maintainer identity require a valid encryption key and encrypted identity. Without a
                stored identity, Deployer can use its own identity configuration.
            </p>
        </ProseSection>
        <ProseSection id="display-the-keys" title="Display the keys">
            <p>Print the decrypted private key:</p>
            <CodeExample
                label="Display the private key"
                language="bash"
                :code="privateKeyCommand" />
            <p>Derive and print the public key without persisting a second key value.</p>
            <CodeExample label="Display the public key" language="bash" :code="publicKeyCommand" />
            <p>
                In Maintainer 1.14.6 and later, the line above the key reads
                <code># Maintainer deployer key</code>. Copy both lines to
                <code>~/.ssh/authorized_keys</code> for the deployment user on the server. Use
                <code>ssh:public --raw</code> to print only the public key line.
            </p>
            <p>
                The private command writes sensitive material to standard output. Use it only when
                the caller and terminal history are prepared to protect the value.
            </p>
        </ProseSection>
        <ProseSection id="use-the-helpers" title="Use the helpers">
            <p>
                Laravel applications can use the Composer-autoloaded helpers without booting the
                Maintainer PHAR or starting a subprocess:
            </p>
            <CodeExample label="Use the SSH helpers" language="php" :code="sshHelpersExample" />
            <p>
                Both helpers delegate to
                <code>ArtisanToolbox\Maintainer\Ssh\MaintainerSshKeys</code> and resolve the active
                Laravel container's <code>maintainer_secrets.key</code> and encrypted
                <code>ssh_key</code>. They throw an actionable runtime exception when either value
                is missing, malformed, or cannot be decrypted.
            </p>
            <p>
                When <code>maintainer_secrets.key</code> is absent, the helpers fall back to
                Laravel's <code>app.key</code>. An explicitly configured <code>null</code> value
                does not use that fallback.
            </p>
        </ProseSection>
        <ProseSection id="use-the-identity-for-deployment" title="Use the identity for deployment">
            <p>
                When an encrypted Maintainer identity is configured, the
                <code>deploy</code> and <code>deploy:unlock</code> commands decrypt the key into a
                restricted temporary file, pass only its path to Deployer, and delete it after the
                process exits. See
                <DocsLink
                    href="https://atb.dev.br/packages/maintainer/deployment/deploy/#ssh-identity"
                    >Run a Deployment</DocsLink
                >
                for lifecycle and override details.
            </p>
        </ProseSection>
    </article>
</template>
