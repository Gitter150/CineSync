const Seat = require('../models/Seat');

const ROWS = [
  { row: 'A', tier: 'Standard', price: 150 },
  { row: 'B', tier: 'Standard', price: 150 },
  { row: 'C', tier: 'Premium', price: 250 },
  { row: 'D', tier: 'Premium', price: 250 },
  { row: 'E', tier: 'VIP', price: 350 },
  { row: 'F', tier: 'VIP', price: 350 },
];

const SEATS_PER_ROW = 8;

/**
 * Seeds the theatre with 48 seats (6 rows x 8 seats) if the collection is empty.
 */
async function seedSeatsIfEmpty() {
  const count = await Seat.countDocuments();
  if (count > 0) return;

  const docs = [];
  for (const { row, tier, price } of ROWS) {
    for (let num = 1; num <= SEATS_PER_ROW; num++) {
      docs.push({
        seatNumber: `${row}${num}`,
        row,
        number: num,
        tier,
        price,
        status: 'available',
      });
    }
  }

  await Seat.insertMany(docs);
  console.log(`Seeded ${docs.length} theatre seats in MongoDB.`);
}

module.exports = { seedSeatsIfEmpty };
