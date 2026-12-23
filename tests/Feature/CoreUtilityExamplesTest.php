<?php

use App\Documentation\InstallationCommands;
use App\Documentation\PageSlug;
use ArtisanToolbox\Core\Facades\Regex;
use Illuminate\Support\Number;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Fixtures\CoreExamplePriority;
use Tests\Fixtures\CoreExampleStatus;

test('serves the Core utility guides with the installed released version', function (PageSlug $guide, string $component) {
    $version = InstallationCommands::composerVersion('artisan-toolbox/core');

    expect(version_compare($version, '1.7.0', '>='))->toBeTrue();

    $this->withoutVite()->get($guide->url())->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component($component)
        ->where('page.package.documentedVersion', $version)
        ->where('page.package.stability', 'Stable')
        ->where('page.package.installationCommands.composer.code', 'composer require artisan-toolbox/core:'.$version)
    );
})->with([
    [PageSlug::CoreKeyValue, 'docs/core/KeyValue'],
    [PageSlug::CoreNumberFormatting, 'docs/core/NumberFormatting'],
    [PageSlug::CoreStringFormatting, 'docs/core/StringFormatting'],
    [PageSlug::CoreRegex, 'docs/core/Regex'],
]);

test('runs the documented collection and enum examples', function () {
    expect(collect(['draft' => 'Draft', 'live' => 'Published'])->toKeyValueFromArray()->all())->toBe([
        ['key' => 'draft', 'value' => 'Draft'],
        ['key' => 'live', 'value' => 'Published'],
    ])->and(collect(['draft' => 'Draft'])->toKeyValueFromArray('value', 'label')->all())->toBe([
        ['value' => 'draft', 'label' => 'Draft'],
    ])->and(collect([5 => (object) ['id' => 42, 'name' => 'Ada', 'color' => '#336699']])
        ->toKeyValueFromObject('id', 'name', keysToPreserve: ['hex' => 'color'])->all())->toBe([
            5 => ['hex' => '#336699', 'key' => 42, 'value' => 'Ada'],
        ])->and(CoreExampleStatus::toEnumArray())->toBe(['draft' => 'Draft', 'live' => 'Published'])
        ->and(CoreExampleStatus::toKeyValue(sortFlags: null, only: ['live'])->all())->toBe([
            ['key' => 'live', 'value' => 'Published'],
        ])->and(CoreExampleStatus::toKeyValue('value', 'label', direction: SORT_DESC)->all())->toBe([
            ['value' => 'live', 'label' => 'Published'],
            ['value' => 'draft', 'label' => 'Draft'],
        ])->and(CoreExamplePriority::toEnumArrayable(sortKey: 'id', sortFlags: SORT_NUMERIC))->toBe([
            ['id' => 1, 'label' => 'Low'],
            ['id' => 2, 'label' => 'High'],
        ]);
});

test('runs the documented number and string formatting examples', function () {
    expect(Number::spellCurrency(12.20, 'USD', 'en'))->toBe('twelve dollars and twenty cents')
        ->and(Number::spellCurrency(1.25, 'BRL', 'pt_BR'))->toBe('um real e vinte e cinco centavos')
        ->and(Number::spellCurrency(1.01, 'EUR', 'es'))->toBe('un euro y un centavo')
        ->and(Number::roundAsMultipleOf('1.025', '0.01', RoundingMode::HalfAwayFromZero)->value)->toBe('1.03')
        ->and(Number::roundAsMultipleOf('17', '5', RoundingMode::HalfEven)->value)->toBe('15')
        ->and(Number::roundAsMultipleOf('20', '5', RoundingMode::HalfEven, max: '10')->value)->toBe('10')
        ->and(Str::applyMask('12ABCa2c123B4', 'SSS AAA 0000'))->toBe('ABC a2c 1234')
        ->and((string) str('12345')->applyMask('000-00'))->toBe('123-45')
        ->and(Str::applyMask('123', '00000'))->toBe('123')
        ->and(Str::applyMask('123', '\0 000'))->toBe('0 123')
        ->and(Str::personalName('ANA MARIA DE SOUZA'))->toBe('Ana Maria de Souza')
        ->and((string) str('  JÓSE   DA SILVA  ')->personalName())->toBe('Jóse da Silva')
        ->and(Str::personalName(null))->toBeNull();
});

test('runs the documented Regex examples', function () {
    expect(Regex::isEmail('ada@example.com'))->toBeTrue()
        ->and(Regex::isHexColor('#336699'))->toBeTrue()
        ->and(Regex::isIPv4Address('192.0.2.1'))->toBeTrue()
        ->and(Regex::isIPv6Address('2001:db8::1'))->toBeTrue()
        ->and(Regex::isIPAddress('192.0.2.256'))->toBeFalse()
        ->and(Regex::isURL('https://example.com/path?query=1'))->toBeTrue()
        ->and(Regex::isLikePhpVariableChars('customer_id'))->toBeTrue()
        ->and(Regex::isSequenceOfUniqueChar('aaaa'))->toBeTrue()
        ->and(Regex::getHashtags('Olá #arte #café'))->toBe(['#arte', '#café'])
        ->and(Regex::onlyAlpha('A1ã2!'))->toBe('Aã')
        ->and(Regex::onlyAlphaNumeric('A1ã2!'))->toBe('A1ã2')
        ->and(Regex::onlyNumeric('A1ã2!'))->toBe('12')
        ->and(Regex::onlyAlpha('A1ã2 B!', allowSpace: true, allowAccents: false))->toBe('A B');
});
