export type PropertyTypeValue = 'Apartment Block' | 'House' | 'Precast Structure' | 'Backroom';

export type PropertyFormValues = {
  name: string;
  address: string;
  city: string;
  suburb: string;
  province: string;
  postalCode: string;
  propertyType: PropertyTypeValue;
  description: string;
};

export const PROPERTY_TYPES: { value: PropertyTypeValue; label: string; hint: string }[] = [
  { value: 'Apartment Block', label: 'Apartment / Flat', hint: 'Apartments or flats (e.g. 1–2 bedroom units).' },
  { value: 'House', label: 'Residential House', hint: 'Standalone house; bedrooms/bathrooms are set per unit.' },
  { value: 'Precast Structure', label: 'Precast Room(s)', hint: 'Precast rooms (e.g. 3×3 m or 6×3 m units).' },
  { value: 'Backroom', label: 'Backroom', hint: 'Backroom / micro-housing on a residential property.' },
];

export const SA_PROVINCES = [
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal',
  'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape',
];

export const EMPTY_PROPERTY_FORM: PropertyFormValues = {
  name: '',
  address: '',
  city: '',
  suburb: '',
  province: '',
  postalCode: '',
  propertyType: 'Apartment Block',
  description: '',
};

type Props = {
  form: PropertyFormValues;
  setField: <K extends keyof PropertyFormValues>(key: K, value: PropertyFormValues[K]) => void;
  mode?: 'create' | 'edit';
};

export default function PropertyFormFields({ form, setField, mode = 'create' }: Props) {
  const selectedType = PROPERTY_TYPES.find((t) => t.value === form.propertyType);

  return (
    <>
      <div className="rounded-xl border border-gold/20 bg-gold/5 p-4 text-sm text-gray-700">
        <p className="font-semibold text-gray-900 mb-1">{mode === 'edit' ? 'Property details' : 'What are you adding?'}</p>
        <p>
          {mode === 'edit'
            ? 'Update this property/site in the JUMP PROPTECH portfolio. Buildings, rentable units/rooms and unit QR codes remain linked to it.'
            : 'Add a property/site to the JUMP PROPTECH portfolio. After saving, you can add buildings (if needed), rentable units/rooms, and generate the unit QR for tenant onboarding.'}
        </p>
      </div>

      <section className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Property details</h4>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Property / site name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={100}
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="e.g. Sunrise Apartments, 12 Main Street House"
            className="w-full bg-white border border-gray-300 rounded-xl p-3.5 text-sm focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-all"
          />
          <p className="text-xs text-gray-500 mt-1">A clear name staff will recognise in the portfolio register.</p>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            What type of property is this? <span className="text-red-500">*</span>
          </label>
          <select
            required
            value={form.propertyType}
            onChange={(e) => setField('propertyType', e.target.value as PropertyTypeValue)}
            className="w-full bg-white border border-gray-300 rounded-xl p-3.5 text-sm focus:border-gold outline-none text-gray-700"
          >
            {PROPERTY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          {selectedType && (
            <p className="text-xs text-gray-500 mt-1">{selectedType.hint}</p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            Supported stock: apartments/flats, residential houses, precast rooms, and backrooms. Unit configuration
            (bedrooms, bathrooms, size) is set per rentable unit.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Location & address</h4>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Street address <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={255}
            value={form.address}
            onChange={(e) => setField('address', e.target.value)}
            placeholder="e.g. 42 Oxford Road"
            className="w-full bg-white border border-gray-300 rounded-xl p-3.5 text-sm focus:border-gold outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Suburb / area <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.suburb}
              onChange={(e) => setField('suburb', e.target.value)}
              placeholder="e.g. Rosebank"
              className="w-full bg-white border border-gray-300 rounded-xl p-3.5 text-sm focus:border-gold outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              City / town <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setField('city', e.target.value)}
              placeholder="e.g. Johannesburg"
              className="w-full bg-white border border-gray-300 rounded-xl p-3.5 text-sm focus:border-gold outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Province <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={form.province}
              onChange={(e) => setField('province', e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-xl p-3.5 text-sm focus:border-gold outline-none text-gray-700"
            >
              <option value="">Select a province</option>
              {SA_PROVINCES.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Postal code
            </label>
            <input
              type="text"
              value={form.postalCode}
              onChange={(e) => setField('postalCode', e.target.value)}
              placeholder="e.g. 2196"
              className="w-full bg-white border border-gray-300 rounded-xl p-3.5 text-sm focus:border-gold outline-none"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Additional information</h4>
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Notes / description <span className="text-gray-400 font-normal normal-case">(optional)</span>
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            maxLength={2000}
            placeholder="Any useful context for staff (access notes, stand/erf, structure details, etc.). Photos and supporting documents can be added to units/records."
            className="w-full bg-white border border-gray-300 rounded-xl p-3.5 text-sm focus:border-gold outline-none h-28 resize-none"
          />
        </div>
      </section>
    </>
  );
}
