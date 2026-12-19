const statusValues = ['open', 'scheduled', 'closed'];

module.exports = {
  topics: {
    fields: {
      name: { type: 'string', max: 80 },
      description: { type: 'string', max: 300 },
    },
  },
  consultations: {
    fields: {
      topicId: { type: 'integer', refersTo: 'topics' },
      title: { type: 'string', max: 120 },
      status: { type: 'string', choices: statusValues },
    },
  },
  notes: {
    fields: {
      consultationId: { type: 'integer', refersTo: 'consultations' },
      text: { type: 'string', max: 500 },
    },
  },
};
