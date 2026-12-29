import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import { CountUp } from 'use-count-up';
import { count, day } from './format.js';
import WeeklyChart from './WeeklyChart.jsx';

function Total({ id, title, value, color, note }) {
  return (
    <Col md={4}>
      <Card bg={color} text="white" className="text-center h-100">
        <Card.Body>
          <Card.Title as="h2">{title}</Card.Title>
          <Card.Text className="fs-4" data-testid={id}>
            <CountUp isCounting end={value} thousandsSeparator="," duration={1.5} />
          </Card.Text>
        </Card.Body>
        <Card.Footer>
          <small>{note}</small>
        </Card.Footer>
      </Card>
    </Col>
  );
}

function Country({ country }) {
  return (
    <Col>
      <Card as="article" bg="light" className="text-center h-100">
        <span className={`flag fi fi-${country.code.toLowerCase()} card-img-top`} aria-hidden="true" />
        <Card.Body>
          <Card.Title as="h3" className="h5">{country.name}</Card.Title>
          <Card.Text className="mb-1">Cases {count(country.cases)}</Card.Text>
          <Card.Text className="mb-1">Deaths {count(country.deaths)}</Card.Text>
          <Card.Text className="mb-1">New cases {count(country.newCases)}</Card.Text>
          <Card.Text className="mb-1">New deaths {count(country.newDeaths)}</Card.Text>
        </Card.Body>
      </Card>
    </Col>
  );
}

function Stats({ data: { week, totals, weeks, countries } }) {
  const [search, setSearch] = useState('');
  const found = countries.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase()));
  const upTo = `Up to ${day(week)}`;

  return (
    <>
      <Row className="g-3">
        <Total id="cases" title="Cases" value={totals.cases} color="secondary" note={upTo} />
        <Total id="deaths" title="Deaths" value={totals.deaths} color="danger" note={upTo} />
        <Total id="newCases" title="New cases" value={totals.newCases} color="primary" note={`Week dated ${day(week)}`} />
      </Row>
      <p className="text-body-secondary small mt-2">
        Source: <a href="https://data.who.int/dashboards/covid19">WHO COVID-19 dashboard</a>. {totals.reporting} countries and
        territories reported cases for the latest week. Many now report little or nothing and recent weeks are often revised,
        so a low number does not mean little spread.
      </p>
      <WeeklyChart weeks={weeks} />
      <Form onSubmit={(event) => event.preventDefault()} role="search">
        <Form.Control type="search" aria-label="Search a country" placeholder="Search a country" value={search} onChange={(e) => setSearch(e.target.value)} />
      </Form>
      <Row xs={1} sm={2} lg={3} className="g-3 my-1">
        {found.map((c) => (
          <Country key={c.code} country={c} />
        ))}
      </Row>
      {!found.length && <p className="text-center">No country matches “{search}”.</p>}
    </>
  );
}

export default function App() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const response = await fetch('/api/stats');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setData(await response.json());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Container as="main" className="py-4">
      <h1 className="text-center h2 mb-4">COVID-19 Dashboard</h1>
      {data ? (
        <Stats data={data} />
      ) : failed ? (
        <Alert variant="warning" className="text-center">
          The figures could not be loaded. <Button size="sm" variant="outline-dark" onClick={load}>Try again</Button>
        </Alert>
      ) : (
        <div className="text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading</span>
          </Spinner>
        </div>
      )}
    </Container>
  );
}
