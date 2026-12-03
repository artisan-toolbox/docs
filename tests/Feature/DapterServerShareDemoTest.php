<?php

use Inertia\Testing\AssertableInertia as Assert;

test('serves the published Dapter share demo and produces identical links through PHP and Vue', function () {
    $this->withoutVite()->get(route('docs.show', ['slug' => 'dapter/vue-navigation']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('docs/dapter/VueNavigation')
            ->where('serverShareDemo.named', route('demo.dapter.share', ['mode' => 'named'], absolute: false)));

    $url = $this->getJson(route('demo.dapter.share', ['mode' => 'named']))->assertOk()->json('url');
    $this->getJson(route('demo.dapter.share', ['mode' => 'literal']))->assertOk()->assertExactJson(['url' => $url]);
    $this->get(route('demo.dapter.share', ['mode' => 'redirect']))->assertRedirect($url);

    $token = explode('dapter_server_share_catalog.shared=', $url)[1];
    expect($token)->toMatch('/^s1\.[A-Za-z0-9_-]+$/');
    $envelope = json_decode(base64_decode(strtr(substr($token, 3), '-_', '+/'), true), flags: JSON_THROW_ON_ERROR);
    $this->postJson(route('dapter.data', ['source' => $envelope->source]), ['version' => 2, 'state' => $envelope->state], [
        'X-Dapter-Browser-State' => '1',
        'X-Dapter-Share-Token' => '1',
    ])->assertOk()->assertJsonPath('shareToken', $token)->assertJsonPath('data.0.name', 'Pencil case');
    $this->postJson(route('dapter.share', ['source' => $envelope->source]), [
        'version' => 1,
        'route' => 'docs.show',
        'parameters' => ['slug' => 'dapter/vue-navigation'],
        'operations' => [
            ['adapterId', 'shared'],
            ['searchField', 'name', 'Pencil', 'starts_with'],
            ['orderBy', 'name', 'asc', 'natural'],
            ['perPage', 1],
            ['page', 2],
        ],
    ])->assertOk()->assertExactJson(['version' => 1, 'url' => $url]);
});
