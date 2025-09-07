### Logging into to SQD
log in using an api key. You can get an api key at app.subsquid.io.

```bash
sqd auth -k <YOUR_API_KEY_HERE>
```

### Deploying a Squid
```bash
sqd deploy --org fig-tree-capital .
```

### Interfacing with Solana programs

Subsquid provides a tool for retrieving program IDLs and generating boilerplate ABI code for data decoding. 

This can be done with: 
```bash
# For the whirlpool program
npx squid-solana-typegen src/abi whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc#whirlpool
```

Here, `src/abi` is the destination folder and the `whirlpool` suffix sets the base name for the generated file.

If you have an `idl` already, you can generate the types with: 
```bash
npx squid-solana-typegen src/abi whirlpool.json
# or, if you have multiple
npx squid-solana-typegen src/abi ./idl/* 
```

### Adding new database models

If you want to add new db models, or adjust existing ones, go into `schema.graphql` and perform
required changes. Next, you will need to generate new TypeORM models from the schema. You can do
this by running:

```bash
npm run types:generate
```
> NOTE: you must run `npm run build` so that the new files can be detected to create a migration

Once you have TypeORM models generated (check `model/generated` folder), you are ready to generate
migrations file and then apply it.
```bash
npm run migration:generate
```

Now, apply the migration:
```bash
npm run migration:apply
```

### Run indexer

```bash
# Install dependencies
npm i

# Compile the project
npm run build

# Launch Postgres database to store the data
docker compose up -d

# Apply database migrations to create the target schema
npm run migration:apply

# Run indexer
npm run start

# Checkout indexed swaps
docker exec "$(basename "$(pwd)")-db-1" psql -U postgres \
  -c "SELECT slot, from_token, to_token, from_amount, to_amount FROM exchange ORDER BY id LIMIT 10"
```

For further details, please consult heavily commented [main.ts](./src/main.ts). 

For even more details, see [Solana Indexing Docs](https://docs.subsquid.io/solana-indexing/)