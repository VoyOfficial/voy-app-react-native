import { formatShortLocation } from '~/data/helpers';

describe('Data: formatShortLocation', () => {
  test('should prefer city and state when both are provided', () => {
    expect(
      formatShortLocation(
        'One Amphitheatre Pkwy, Mountain View, CA 94043, USA',
        'Gramado',
        'RS',
      ),
    ).toEqual('Gramado - RS');
  });

  test('should return only city when state is missing', () => {
    expect(
      formatShortLocation('Street, City, ST 123', 'Mountain View'),
    ).toEqual('Mountain View');
  });

  test('should derive city and state from a full comma-separated address', () => {
    expect(
      formatShortLocation(
        'One Amphitheatre Pkwy, Mountain View, CA 94043, USA',
      ),
    ).toEqual('Mountain View - CA');
  });

  test('should derive city and state from a Brazilian address with Cidade - UF', () => {
    expect(formatShortLocation('Rua X, 123, Gramado - RS, Brasil')).toEqual(
      'Gramado - RS',
    );
  });

  test('should derive city and state when Brazilian address ends with Cidade - UF', () => {
    expect(formatShortLocation('Av. Borges de Medeiros, Gramado - RS')).toEqual(
      'Gramado - RS',
    );
  });

  test('should keep short addresses unchanged when city and state cannot be inferred', () => {
    expect(formatShortLocation('R. A. J. Renner - Bairro Lago Negro')).toEqual(
      'R. A. J. Renner - Bairro Lago Negro',
    );
  });

  test('should return empty string when address is blank', () => {
    expect(formatShortLocation('   ')).toEqual('');
  });
});
