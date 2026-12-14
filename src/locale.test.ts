import {describe,it,expect} from 'vitest';
import {chooseLocale,tr,localMoney,localDecimal,localDateLabel} from './locale';
describe('Language selection and document formatting',()=>{
 it('uses explicit choices, then saved preferences, then browser language',()=>{
  expect(chooseLocale('it','en','en-US')).toBe('it');
  expect(chooseLocale(undefined,'en','it-IT')).toBe('en');
  expect(chooseLocale(undefined,undefined,'it-CH')).toBe('it');
  expect(chooseLocale(undefined,undefined,'en-GB')).toBe('en');
  expect(chooseLocale(undefined,undefined,'de-DE')).toBe('en');
  expect(chooseLocale(undefined,undefined,undefined)).toBe('it');
 });
 it('localises labels without changing unrecognised values',()=>{
  expect(tr('Preventivo','en')).toBe('Quote');
  expect(tr('Fattura pro forma','en')).toBe('Pro forma invoice');
  expect(tr('DOCUMENTO NON FISCALE','en')).toBe('NOT A TAX INVOICE');
  expect(tr('Subtotale','en')).toBe('Subtotal');
  expect(tr('Pagamento','it')).toBe('Pagamento');
  expect(tr('Unrecognised example','en')).toBe('Unrecognised example');
 });
 it('keeps euros and precision, with local decimal and date conventions',()=>{
  expect(localMoney('123456789012.34','it')).toBe('123.456.789.012,34 €');
  expect(localMoney('123456789012.34','en')).toBe('€123,456,789,012.34');
  expect(localMoney('-12.50','en')).toBe('-€12.50');
  expect(localDecimal('12.50','it')).toBe('12,50');
  expect(localDecimal('12,50','en')).toBe('12.50');
  expect(localDateLabel('2026-12-13','it')).toBe('13/12/2026');
  expect(localDateLabel('2026-12-13','en')).toBe('13 Dec 2026');
 });
});

describe('English demo and copy polish',()=>{it('localises demo project name and uses British spelling',()=>{expect(tr('Progetto Aurora','en')).toBe('Aurora Project');expect(tr('Aggiungi ai preferiti','en')).toBe('Add to favourites');expect(tr('Progetto Aurora','it')).toBe('Progetto Aurora');});});
