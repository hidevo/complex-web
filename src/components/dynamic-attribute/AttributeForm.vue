<template>
    <q-dialog v-model="show" persistent>
        <q-card class="dialog">
            <q-card-section class="row items-center">
                <div class="text-h6">编辑扩展属性</div>
            </q-card-section>

            <q-card-section class="q-pa-md">
                <q-toggle v-if="attribute.attributeType === 'boolean'" v-model="attribute.data"
                    :label="attribute.label" />

                <q-input v-else-if="attribute.attributeType === 'text'" v-model="attribute.data"
                    :label="attribute.label" />
                <q-input v-else-if="attribute.attributeType === 'textarea'" v-model="attribute.data"
                    :label="attribute.label" type="textarea" />

                <q-input v-else-if="attribute.attributeType === 'number'" v-model="attribute.data"
                    :label="attribute.label" type="number" />

                <SelectorAttribute v-else-if="attribute.attributeType === 'selector'" v-model="attribute" />

                <TextListAttribute v-else-if="attribute.attributeType === 'textList'" v-model="attribute" />

                <CategorySelectorAttribute v-else-if="attribute.attributeType === 'categorySelector'"
                    v-model="attribute" />
            </q-card-section>

            <q-card-actions align="right">
                <q-btn flat label="取消" color="grey" v-close-popup />
                <q-btn label="确定" color="primary" @click="submit" />
            </q-card-actions>
        </q-card>
    </q-dialog>
</template>

<script setup lang="ts">
import { ref, toRaw, watch } from 'vue';

import { BaseDynamicAttribute } from 'src/types/dynamic-attribute';
import SelectorAttribute from './SelectorAttribute.vue';
import TextListAttribute from './TextListAttribute.vue';
import CategorySelectorAttribute from './CategorySelectorAttribute.vue';


defineOptions({
    name: 'AttributeForm'
});

const model = defineModel<BaseDynamicAttribute>({ type: Object as () => BaseDynamicAttribute });
const show = defineModel<boolean>("show", { type: Boolean, default: false });

const attribute = ref<BaseDynamicAttribute>({} as BaseDynamicAttribute);

watch(() => model.value, (newValue) => {
    if (newValue) {
        attribute.value = JSON.parse(JSON.stringify(newValue));
    }
});

const submit = () => {
    model.value = attribute.value;
    show.value = false;
};
</script>

<style scoped>
.dialog {
    width: 80vw;
    max-width: 400px;
}
</style>