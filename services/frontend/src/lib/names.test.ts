import { parseNames } from './names'

test('citește câte un nume pe rând, fără rânduri goale sau repetate', () => {
  expect(parseNames(' Andrei \n\nMihai\r\nandrei\nȘtefan')).toEqual(['Andrei', 'Mihai', 'Ștefan'])
})
