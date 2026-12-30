'use client';

import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious
} from '@/components/ui/carousel';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from '@/components/ui/pagination';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import MonsterCard from '@/components/monsters/monster-card';
import type { MonsterSummary } from '@/lib/monsters';

export default function MonsterGallery({
  monsters
}: {
  monsters: MonsterSummary[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();

  const requestedMonsterId = searchParams.get('slide') || '';
  const subscribe = useCallback(
    (notify: () => void) => {
      carouselApi?.on('select', notify);
      return () => {
        carouselApi?.off('select', notify);
      };
    },
    [carouselApi]
  );
  const currentSlide = useSyncExternalStore(
    subscribe,
    () => carouselApi?.selectedScrollSnap() ?? 0,
    () => 0
  );

  useEffect(() => {
    if (!carouselApi) return;

    const requested = monsters.findIndex(
      (monster) => monster.id === requestedMonsterId
    );
    carouselApi.scrollTo(requested === -1 ? 1 : requested, true);
  }, [carouselApi, monsters, requestedMonsterId]);

  useEffect(() => {
    if (!carouselApi) return;

    const onSelect = () => {
      const selectedMonsterId = monsters[carouselApi.selectedScrollSnap()]?.id;
      if (selectedMonsterId) {
        router.push(`?slide=${selectedMonsterId}`, { scroll: false });
      }
    };

    carouselApi.on('select', onSelect);
    return () => {
      carouselApi.off('select', onSelect);
    };
  }, [carouselApi, router, monsters]);

  const handlePaginationClick = (index: number) => {
    carouselApi?.scrollTo(index);
  };

  const renderPaginationItems = () => {
    const items = [];
    const totalPages = monsters.length;
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 0; i < totalPages; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              onClick={() => handlePaginationClick(i)}
              isActive={currentSlide === i}
            >
              {i + 1}
            </PaginationLink>
          </PaginationItem>
        );
      }
    } else {
      const startPage = Math.max(
        0,
        Math.min(currentSlide - 2, totalPages - maxVisiblePages)
      );
      const endPage = Math.min(startPage + maxVisiblePages, totalPages);

      if (startPage > 0) {
        items.push(
          <PaginationItem key='start'>
            <PaginationLink onClick={() => handlePaginationClick(0)}>
              1
            </PaginationLink>
          </PaginationItem>
        );
        if (startPage > 1) {
          items.push(<PaginationEllipsis key='ellipsis-start' />);
        }
      }

      for (let i = startPage; i < endPage; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              onClick={() => handlePaginationClick(i)}
              isActive={currentSlide === i}
            >
              {i + 1}
            </PaginationLink>
          </PaginationItem>
        );
      }

      if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
          items.push(<PaginationEllipsis key='ellipsis-end' />);
        }
        items.push(
          <PaginationItem key='end'>
            <PaginationLink
              onClick={() => handlePaginationClick(totalPages - 1)}
            >
              {totalPages}
            </PaginationLink>
          </PaginationItem>
        );
      }
    }

    return items;
  };

  if (monsters.length === 0) return null;

  return (
    <>
      <Carousel setApi={setCarouselApi} className='mx-auto w-full max-w-2xl'>
        <CarouselContent>
          {monsters.map((monster) => (
            <CarouselItem key={monster.id}>
              <MonsterCard monster={monster} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious variant='default' />
        <CarouselNext variant='default' />
      </Carousel>
      <div className='mt-4 flex justify-center'>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() =>
                  handlePaginationClick(Math.max(0, currentSlide - 1))
                }
              />
            </PaginationItem>
            {renderPaginationItems()}
            <PaginationItem>
              <PaginationNext
                onClick={() =>
                  handlePaginationClick(
                    Math.min(monsters.length - 1, currentSlide + 1)
                  )
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </>
  );
}
